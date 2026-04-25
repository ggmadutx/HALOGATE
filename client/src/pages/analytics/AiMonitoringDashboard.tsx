/**
 * AI Monitoring Dashboard
 *
 * Unified dashboard for monitoring AI services, caching performance,
 * user feedback, and template versioning/A/B testing.
 */

import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Zap,
  ThumbsUp,
  ThumbsDown,
  Activity,
  Clock,
  Database,
  GitBranch,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  PieChart,
  Settings,
} from "lucide-react";

interface AiServiceMetrics {
  service: string;
  totalFeedback: number;
  averageAccuracyRating: number;
  averageUsefulnessRating: number;
  averageOverallRating: number;
  positiveFeedback: number;
  negativeFeedback: number;
  cacheHitRate: number;
  averageProcessingTime: number;
  commonIssues: { issue: string; count: number }[];
}

interface TemplateVersion {
  version: string;
  status: string;
  totalGenerations: number;
  averageRating: number;
  averageCost: number;
  averageLatency: number;
  cacheHitRate: number;
  positiveFeedbackRate: number;
  negativeFeedbackRate: number;
}

interface TemplatePerformance {
  templateName: string;
  versions: TemplateVersion[];
}

export function AiMonitoringDashboard() {
  const [feedbackAnalytics, setFeedbackAnalytics] = useState<AiServiceMetrics[]>([]);
  const [templatePerformance, setTemplatePerformance] = useState<
    Record<string, TemplatePerformance>
  >({});
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<number>(30);
  const [loading, setLoading] = useState(true);

  // Cost savings calculation
  const [costMetrics, setCostMetrics] = useState({
    totalCost: 0,
    costSavedFromCache: 0,
    averageCostPerGeneration: 0,
    monthlyProjection: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, [selectedPeriod]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load platform-wide feedback analytics (admin endpoint)
      const feedbackRes = await fetch(
        `/api/ai-feedback/platform-analytics?daysBack=${selectedPeriod}`,
      );
      const feedbackData = await feedbackRes.json();
      setFeedbackAnalytics(feedbackData.analytics || []);

      // Load template performance for key services
      const services = [
        "policy_generator",
        "control_suggestions",
        "control_guidance",
        "policy_auto_fill",
      ];

      const templateData: Record<string, TemplatePerformance> = {};
      for (const service of services) {
        try {
          const templateRes = await fetch(
            `/api/ai-templates/${service}/performance?daysBack=${selectedPeriod}`,
          );
          if (templateRes.ok) {
            const data = await templateRes.json();
            templateData[service] = data;
          }
        } catch (error) {
          console.error(`Failed to load template data for ${service}:`, error);
        }
      }
      setTemplatePerformance(templateData);

      // Calculate cost metrics
      calculateCostMetrics(feedbackData.analytics, templateData);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateCostMetrics = (
    analytics: AiServiceMetrics[],
    templates: Record<string, TemplatePerformance>,
  ) => {
    let totalGenerations = 0;
    let totalCost = 0;
    let cachedGenerations = 0;

    Object.values(templates).forEach((template) => {
      template.versions.forEach((version) => {
        totalGenerations += version.totalGenerations;
        totalCost += version.totalGenerations * version.averageCost;
        cachedGenerations += (version.totalGenerations * version.cacheHitRate) / 100;
      });
    });

    const avgCostPerGen = totalGenerations > 0 ? totalCost / totalGenerations : 0;
    const costSavedFromCache = cachedGenerations * avgCostPerGen;
    const dailyCost = totalCost / selectedPeriod;
    const monthlyProjection = dailyCost * 30;

    setCostMetrics({
      totalCost,
      costSavedFromCache,
      averageCostPerGeneration: avgCostPerGen,
      monthlyProjection,
    });
  };

  const getServiceIcon = (service: string) => {
    const icons: Record<string, any> = {
      control_suggestions: GitBranch,
      policy_generation: Settings,
      policy_auto_fill: Zap,
      control_guidance: BarChart3,
    };
    return icons[service] || Activity;
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return "text-green-600";
    if (rating >= 3) return "text-yellow-600";
    return "text-red-600";
  };

  const getStatusBadgeColor = (status: string) => {
    const colors: Record<string, string> = {
      active: "bg-green-100 text-green-800",
      testing: "bg-blue-100 text-blue-800",
      draft: "bg-gray-100 text-gray-800",
      deprecated: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        {" "}
        <div className="text-center">
          {" "}
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>{" "}
          <p className="text-gray-600">Loading AI metrics...</p>{" "}
        </div>{" "}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {" "}
      {/* Header */}
      <div className="flex items-center justify-between">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold text-gray-900">AI Monitoring Dashboard</h1>{" "}
          <p className="text-gray-600 mt-1">
            {" "}
            Monitor AI performance, costs, and user feedback
          </p>{" "}
        </div>{" "}
        {/* Period Selector */}
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(Number(e.target.value))}
          className="px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
        >
          {" "}
          <option value={7}>Last 7 days</option> <option value={30}>Last 30 days</option>{" "}
          <option value={90}>Last 90 days</option>{" "}
        </select>{" "}
      </div>{" "}
      {/* Cost Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {" "}
        <div className="bg-white rounded-lg shadow p-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-gray-600">Total Cost</p>{" "}
              <p className="text-2xl font-bold text-gray-900">
                {" "}
                ${costMetrics.totalCost.toFixed(2)}
              </p>{" "}
            </div>{" "}
            <DollarSign className="w-10 h-10 text-blue-600" />{" "}
          </div>{" "}
          <p className="text-xs text-gray-500 mt-2">Last {selectedPeriod} days</p>{" "}
        </div>{" "}
        <div className="bg-white rounded-lg shadow p-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-gray-600">Cache Savings</p>{" "}
              <p className="text-2xl font-bold text-green-600">
                {" "}
                ${costMetrics.costSavedFromCache.toFixed(2)}
              </p>{" "}
            </div>{" "}
            <Database className="w-10 h-10 text-green-600" />{" "}
          </div>{" "}
          <p className="text-xs text-gray-500 mt-2">
            {" "}
            {(
              (costMetrics.costSavedFromCache /
                (costMetrics.totalCost + costMetrics.costSavedFromCache)) *
              100
            ).toFixed(0)}
            % saved
          </p>{" "}
        </div>{" "}
        <div className="bg-white rounded-lg shadow p-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-gray-600">Avg Cost/Generation</p>{" "}
              <p className="text-2xl font-bold text-gray-900">
                {" "}
                ${costMetrics.averageCostPerGeneration.toFixed(4)}
              </p>{" "}
            </div>{" "}
            <Zap className="w-10 h-10 text-yellow-600" />{" "}
          </div>{" "}
          <p className="text-xs text-gray-500 mt-2">Per AI request</p>{" "}
        </div>{" "}
        <div className="bg-white rounded-lg shadow p-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-gray-600">Monthly Projection</p>{" "}
              <p className="text-2xl font-bold text-gray-900">
                {" "}
                ${costMetrics.monthlyProjection.toFixed(2)}
              </p>{" "}
            </div>{" "}
            <TrendingUp className="w-10 h-10 text-purple-600" />{" "}
          </div>{" "}
          <p className="text-xs text-gray-500 mt-2">Based on current usage</p>{" "}
        </div>{" "}
      </div>{" "}
      {/* AI Services Performance */}
      <div className="bg-white rounded-lg shadow">
        {" "}
        <div className="px-6 py-4 border-b border-gray-200">
          {" "}
          <h2 className="text-xl font-semibold text-gray-900">AI Services Performance</h2>{" "}
        </div>{" "}
        <div className="p-6">
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            {feedbackAnalytics.map((service) => {
              const Icon = getServiceIcon(service.service);
              return (
                <div
                  key={service.service}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  {" "}
                  <div className="flex items-center gap-3 mb-3">
                    {" "}
                    <Icon className="w-6 h-6 text-blue-600" />{" "}
                    <h3 className="font-semibold text-gray-900">
                      {" "}
                      {service.service.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                    </h3>{" "}
                  </div>{" "}
                  <div className="space-y-2">
                    {" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-sm text-gray-600">Overall Rating</span>{" "}
                      <span
                        className={`font-semibold ${getRatingColor(service.averageOverallRating)}`}
                      >
                        {" "}
                        {service.averageOverallRating.toFixed(1)}/5
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-sm text-gray-600">Cache Hit Rate</span>{" "}
                      <span className="font-semibold text-green-600">
                        {" "}
                        {service.cacheHitRate.toFixed(0)}%
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between">
                      {" "}
                      <span className="text-sm text-gray-600">Avg Response</span>{" "}
                      <span className="font-semibold text-gray-900">
                        {" "}
                        {service.averageProcessingTime.toFixed(0)}ms
                      </span>{" "}
                    </div>{" "}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      {" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <ThumbsUp className="w-4 h-4 text-green-600" />{" "}
                        <span className="text-sm text-gray-600">
                          {service.positiveFeedback}
                        </span>{" "}
                      </div>{" "}
                      <div className="flex items-center gap-1">
                        {" "}
                        <ThumbsDown className="w-4 h-4 text-red-600" />{" "}
                        <span className="text-sm text-gray-600">
                          {service.negativeFeedback}
                        </span>{" "}
                      </div>{" "}
                      <span className="text-xs text-gray-500">
                        {" "}
                        {service.totalFeedback} total
                      </span>{" "}
                    </div>{" "}
                    {service.commonIssues.length > 0 && (
                      <div className="pt-2 border-t border-gray-100">
                        {" "}
                        <p className="text-xs text-gray-500 mb-1">Top Issue:</p>{" "}
                        <div className="flex items-center justify-between">
                          {" "}
                          <span className="text-xs text-red-600">
                            {" "}
                            {service.commonIssues[0].issue.replace(/_/g, " ")}
                          </span>{" "}
                          <span className="text-xs text-gray-500">
                            {" "}
                            {service.commonIssues[0].count}x
                          </span>{" "}
                        </div>{" "}
                      </div>
                    )}
                  </div>{" "}
                </div>
              );
            })}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      {/* Template Version Comparison */}
      <div className="bg-white rounded-lg shadow">
        {" "}
        <div className="px-6 py-4 border-b border-gray-200">
          {" "}
          <h2 className="text-xl font-semibold text-gray-900">Template Versions</h2>{" "}
          <p className="text-sm text-gray-600 mt-1">
            {" "}
            Compare AI prompt template performance and manage A/B tests
          </p>{" "}
        </div>{" "}
        <div className="p-6">
          {" "}
          {/* Template Selector */}
          <div className="mb-6">
            {" "}
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {" "}
              Select Template
            </label>{" "}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {" "}
              {Object.keys(templatePerformance).map((templateName) => (
                <button
                  key={templateName}
                  onClick={() => setSelectedTemplate(templateName)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    selectedTemplate === templateName
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {" "}
                  {templateName.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </button>
              ))}
            </div>{" "}
          </div>{" "}
          {/* Version Comparison Table */}
          {selectedTemplate && templatePerformance[selectedTemplate] && (
            <div className="overflow-x-auto">
              {" "}
              <table className="min-w-full divide-y divide-gray-200">
                {" "}
                <thead className="bg-gray-50">
                  {" "}
                  <tr>
                    {" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Version
                    </th>{" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Status
                    </th>{" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Generations
                    </th>{" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Rating
                    </th>{" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Cost
                    </th>{" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Latency
                    </th>{" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Cache %
                    </th>{" "}
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      {" "}
                      Positive %
                    </th>{" "}
                  </tr>{" "}
                </thead>{" "}
                <tbody className="bg-white divide-y divide-gray-200">
                  {" "}
                  {templatePerformance[selectedTemplate].versions.map((version) => (
                    <tr key={version.version} className="hover:bg-gray-50">
                      {" "}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {" "}
                        v{version.version}
                      </td>{" "}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {" "}
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusBadgeColor(
                            version.status,
                          )}`}
                        >
                          {" "}
                          {version.status}
                        </span>{" "}
                      </td>{" "}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {" "}
                        {version.totalGenerations.toLocaleString()}
                      </td>{" "}
                      <td className="px-6 py-4 whitespace-nowrap">
                        {" "}
                        <span
                          className={`text-sm font-semibold ${getRatingColor(version.averageRating)}`}
                        >
                          {" "}
                          {version.averageRating.toFixed(1)}/5
                        </span>{" "}
                      </td>{" "}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {" "}
                        ${version.averageCost.toFixed(4)}
                      </td>{" "}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {" "}
                        {version.averageLatency}ms
                      </td>{" "}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                        {" "}
                        {version.cacheHitRate.toFixed(0)}%
                      </td>{" "}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {" "}
                        {version.positiveFeedbackRate.toFixed(0)}%
                      </td>{" "}
                    </tr>
                  ))}
                </tbody>{" "}
              </table>{" "}
            </div>
          )}
        </div>{" "}
      </div>{" "}
      {/* Quick Actions */}
      <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
        {" "}
        <h3 className="text-lg font-semibold text-blue-900 mb-4">Quick Actions</h3>{" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {" "}
          <button
            onClick={() => (window.location.href = "/api/ai-feedback/pending")}
            className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg hover:shadow-md transition-shadow text-left"
          >
            {" "}
            <AlertTriangle className="w-5 h-5 text-yellow-600" />{" "}
            <div>
              {" "}
              <p className="font-medium text-gray-900">Review Pending Feedback</p>{" "}
              <p className="text-sm text-gray-600">Address user issues</p>{" "}
            </div>{" "}
          </button>{" "}
          <button
            onClick={() => loadDashboardData()}
            className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg hover:shadow-md transition-shadow text-left"
          >
            {" "}
            <Activity className="w-5 h-5 text-blue-600" />{" "}
            <div>
              {" "}
              <p className="font-medium text-gray-900">Refresh Dashboard</p>{" "}
              <p className="text-sm text-gray-600">Update all metrics</p>{" "}
            </div>{" "}
          </button>{" "}
          <button className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg hover:shadow-md transition-shadow text-left">
            {" "}
            <Settings className="w-5 h-5 text-gray-600" />{" "}
            <div>
              {" "}
              <p className="font-medium text-gray-900">Manage Templates</p>{" "}
              <p className="text-sm text-gray-600">Configure A/B tests</p>{" "}
            </div>{" "}
          </button>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}

export default AiMonitoringDashboard;
