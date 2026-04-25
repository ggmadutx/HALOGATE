import { PublicLayout } from "@/components/public/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowLeft,
  Server,
  Clock,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  MessageSquare,
  Shield,
  Activity,
  Zap,
  Mail,
  DollarSign,
} from "lucide-react";

export default function SLA() {
  const breadcrumbs = [{ label: "Legal" }, { label: "Service Level Agreement" }];

  return (
    <PublicLayout breadcrumbs={breadcrumbs}>
      {" "}
      <div className="min-h-screen bg-[#0d1117]">
        {" "}
        <section className="py-20 px-4 sm:px-6">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <Badge className="mb-6 bg-[#17B8A6]/20 text-[#64FFDA] border-[#17B8A6]/30 text-xs uppercase tracking-wide">
              {" "}
              Last Updated: April 2026
            </Badge>{" "}
            <div className="flex items-center gap-4 mb-4">
              {" "}
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-back"
                asChild
                aria-label="Go back"
              >
                <Link href="/">
                  {" "}
                  <ArrowLeft className="h-5 w-5" />{" "}
                </Link>
              </Button>{" "}
              <h1 className="text-4xl font-bold text-[#E8EEF2]"> Service Level Agreement</h1>{" "}
            </div>{" "}
            <p className="text-xl text-[#A0B1C0] mb-8">
              {" "}
              Our commitment to platform reliability, uptime, and responsive support across all
              subscription tiers.
            </p>{" "}
            <div className="grid md:grid-cols-3 gap-4 mb-12">
              {" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-center gap-3 mb-2">
                    {" "}
                    <Activity className="h-8 w-8 text-[#64FFDA]" />{" "}
                    <div className="text-2xl font-bold text-[#E8EEF2]">99.95%</div>{" "}
                  </div>{" "}
                  <div className="text-sm text-[#A0B1C0]">Maximum Uptime Commitment</div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-center gap-3 mb-2">
                    {" "}
                    <Zap className="h-8 w-8 text-[#64FFDA]" />{" "}
                    <div className="text-2xl font-bold text-[#E8EEF2]">2 Hours</div>{" "}
                  </div>{" "}
                  <div className="text-sm text-[#A0B1C0]">
                    Critical Response Time (Enterprise)
                  </div>{" "}
                </CardContent>{" "}
              </Card>{" "}
              <Card className="bg-[#1A2332] border-[#2D3F54]">
                {" "}
                <CardContent className="p-6">
                  {" "}
                  <div className="flex items-center gap-3 mb-2">
                    {" "}
                    <DollarSign className="h-8 w-8 text-[#64FFDA]" />{" "}
                    <div className="text-2xl font-bold text-[#E8EEF2]">50%</div>{" "}
                  </div>{" "}
                  <div className="text-sm text-[#A0B1C0]">Max Service Credit for Breaches</div>{" "}
                </CardContent>{" "}
              </Card>{" "}
            </div>{" "}
          </div>{" "}
        </section>{" "}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-6xl mx-auto">
            {" "}
            <Tabs defaultValue="traditional" className="space-y-6">
              {" "}
              <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
                {" "}
                <TabsTrigger
                  value="traditional"
                  className="flex items-center gap-2"
                  data-testid="tab-traditional"
                >
                  {" "}
                  <Server className="h-4 w-4" /> Traditional Track
                </TabsTrigger>{" "}
                <TabsTrigger
                  value="web3"
                  className="flex items-center gap-2"
                  data-testid="tab-web3"
                >
                  {" "}
                  <Shield className="h-4 w-4" /> Digital Assets Track
                </TabsTrigger>{" "}
              </TabsList>{" "}
              {/* TRADITIONAL TRACK */}
              <TabsContent value="traditional" className="space-y-8">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <Activity className="h-5 w-5 text-[#64FFDA]" /> Uptime Commitment
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                        {" "}
                        <h4 className="font-semibold text-[#E8EEF2] mb-2">
                          All Traditional Track Plans
                        </h4>{" "}
                        <p className="text-[#A0B1C0] mb-3">
                          {" "}
                          Halogate commits to{" "}
                          <strong className="text-[#64FFDA]">99.5% uptime</strong> excluding
                          scheduled maintenance.
                        </p>{" "}
                        <p className="text-sm text-[#A0B1C0]">
                          {" "}
                          <strong>Scheduled Maintenance:</strong> We may perform scheduled
                          maintenance with 48 hours' notice. Scheduled maintenance does not count
                          toward downtime.
                        </p>{" "}
                      </div>{" "}
                      <div className="space-y-3">
                        {" "}
                        <h4 className="font-semibold text-[#E8EEF2]">SLA Credits</h4>{" "}
                        <p className="text-sm text-[#A0B1C0] mb-3">
                          {" "}
                          If uptime falls below 99.5% in a calendar month, you are eligible for
                          service credits:
                        </p>{" "}
                        <div className="grid md:grid-cols-3 gap-3">
                          {" "}
                          <Card className="bg-[#0D1117] border-amber-500/30">
                            {" "}
                            <CardContent className="p-4">
                              {" "}
                              <div className="text-sm font-medium text-amber-400 mb-1">
                                99.0% - 99.5%
                              </div>{" "}
                              <div className="text-2xl font-bold text-[#E8EEF2]">5%</div>{" "}
                              <div className="text-xs text-[#A0B1C0] mt-1">Service credit</div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                          <Card className="bg-[#0D1117] border-orange-500/30">
                            {" "}
                            <CardContent className="p-4">
                              {" "}
                              <div className="text-sm font-medium text-orange-400 mb-1">
                                98.0% - 99.0%
                              </div>{" "}
                              <div className="text-2xl font-bold text-[#E8EEF2]">10%</div>{" "}
                              <div className="text-xs text-[#A0B1C0] mt-1">Service credit</div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                          <Card className="bg-[#0D1117] border-red-500/30">
                            {" "}
                            <CardContent className="p-4">
                              {" "}
                              <div className="text-sm font-medium text-red-400 mb-1">
                                &lt; 98.0%
                              </div>{" "}
                              <div className="text-2xl font-bold text-[#E8EEF2]">25%</div>{" "}
                              <div className="text-xs text-[#A0B1C0] mt-1">Service credit</div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                        </div>{" "}
                        <p className="text-xs text-[#A0B1C0] mt-3">
                          {" "}
                          * Credits do not exceed 25% of monthly fees and must be requested within
                          30 days.
                        </p>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <MessageSquare className="h-5 w-5 text-[#64FFDA]" /> Support Response Times
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <p className="text-[#A0B1C0] mb-4">
                        {" "}
                        Support channels: Email (support@halogate.io), Platform ticketing system
                      </p>{" "}
                      <p className="text-sm text-[#A0B1C0] mb-4">
                        {" "}
                        <strong>Business Hours:</strong> Monday-Friday, 9:00 AM - 6:00 PM Central
                        Time (excluding U.S. holidays)
                      </p>{" "}
                      <div className="grid md:grid-cols-2 gap-4">
                        {" "}
                        <div className="space-y-3">
                          {" "}
                          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                            {" "}
                            <div className="flex items-center gap-2 mb-2">
                              {" "}
                              <AlertTriangle className="h-4 w-4 text-red-400" />{" "}
                              <span className="font-semibold text-red-400">Critical</span>{" "}
                            </div>{" "}
                            <p className="text-sm text-[#A0B1C0] mb-2">
                              Platform down, data loss, security breach
                            </p>{" "}
                            <p className="text-lg font-bold text-[#E8EEF2]">
                              4 business hours
                            </p>{" "}
                          </div>{" "}
                          <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/30">
                            {" "}
                            <div className="flex items-center gap-2 mb-2">
                              {" "}
                              <TrendingUp className="h-4 w-4 text-orange-400" />{" "}
                              <span className="font-semibold text-orange-400">High</span>{" "}
                            </div>{" "}
                            <p className="text-sm text-[#A0B1C0] mb-2">
                              Major feature broken, significant impact
                            </p>{" "}
                            <p className="text-lg font-bold text-[#E8EEF2]">
                              8 business hours
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <div className="space-y-3">
                          {" "}
                          <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                            {" "}
                            <div className="flex items-center gap-2 mb-2">
                              {" "}
                              <Clock className="h-4 w-4 text-yellow-400" />{" "}
                              <span className="font-semibold text-yellow-400">Medium</span>{" "}
                            </div>{" "}
                            <p className="text-sm text-[#A0B1C0] mb-2">
                              Moderate issue, workaround available
                            </p>{" "}
                            <p className="text-lg font-bold text-[#E8EEF2]">
                              24 business hours
                            </p>{" "}
                          </div>{" "}
                          <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                            {" "}
                            <div className="flex items-center gap-2 mb-2">
                              {" "}
                              <CheckCircle2 className="h-4 w-4 text-blue-400" />{" "}
                              <span className="font-semibold text-blue-400">Low</span>{" "}
                            </div>{" "}
                            <p className="text-sm text-[#A0B1C0] mb-2">
                              Minor issue, feature request, question
                            </p>{" "}
                            <p className="text-lg font-bold text-[#E8EEF2]">
                              48 business hours
                            </p>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                      <div className="mt-6 p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                        {" "}
                        <h5 className="font-semibold text-amber-400 mb-2">
                          Support Response SLA Credits
                        </h5>{" "}
                        <p className="text-sm text-[#A0B1C0] mb-3">
                          {" "}
                          If we fail to meet support response time commitments:
                        </p>{" "}
                        <div className="grid md:grid-cols-3 gap-2 text-sm">
                          {" "}
                          <div className="p-2 rounded bg-[#0D1117]/50">
                            {" "}
                            <span className="text-[#E8EEF2] font-medium">
                              Miss by &lt;2 hours:
                            </span>{" "}
                            <span className="text-[#A0B1C0] ml-2">No credit</span>{" "}
                          </div>{" "}
                          <div className="p-2 rounded bg-[#0D1117]/50">
                            {" "}
                            <span className="text-[#E8EEF2] font-medium">
                              Miss by 2-4 hours:
                            </span>{" "}
                            <span className="text-[#64FFDA] ml-2 font-semibold">
                              5% daily credit
                            </span>{" "}
                          </div>{" "}
                          <div className="p-2 rounded bg-[#0D1117]/50">
                            {" "}
                            <span className="text-[#E8EEF2] font-medium">
                              Miss by &gt;4 hours:
                            </span>{" "}
                            <span className="text-[#64FFDA] ml-2 font-semibold">
                              10% daily credit
                            </span>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
              {/* DIGITAL ASSETS TRACK */}
              <TabsContent value="web3" className="space-y-8">
                {" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <Activity className="h-5 w-5 text-[#64FFDA]" /> Tiered Uptime Commitments
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-4">
                      {" "}
                      <p className="text-[#A0B1C0] mb-4">
                        {" "}
                        Digital Assets Track offers higher uptime guarantees by tier to meet the
                        demands of crypto and financial operations:
                      </p>{" "}
                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {" "}
                        <Card className="bg-[#0D1117] border-blue-500/30">
                          {" "}
                          <CardContent className="p-4">
                            {" "}
                            <div className="text-sm font-medium text-blue-400 mb-2">
                              Protocol
                            </div>{" "}
                            <div className="text-3xl font-bold text-[#E8EEF2]">99.5%</div>{" "}
                            <div className="text-xs text-[#A0B1C0] mt-1">Standard uptime</div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card className="bg-[#0D1117] border-green-500/30">
                          {" "}
                          <CardContent className="p-4">
                            {" "}
                            <div className="text-sm font-medium text-green-400 mb-2">
                              Exchange
                            </div>{" "}
                            <div className="text-3xl font-bold text-[#E8EEF2]">99.7%</div>{" "}
                            <div className="text-xs text-[#A0B1C0] mt-1">Enhanced uptime</div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card className="bg-[#0D1117] border-purple-500/30">
                          {" "}
                          <CardContent className="p-4">
                            {" "}
                            <div className="text-sm font-medium text-purple-400 mb-2">
                              Global
                            </div>{" "}
                            <div className="text-3xl font-bold text-[#E8EEF2]">99.9%</div>{" "}
                            <div className="text-xs text-[#A0B1C0] mt-1">Premium uptime</div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                        <Card className="bg-[#0D1117] border-[#64FFDA]/50">
                          {" "}
                          <CardContent className="p-4">
                            {" "}
                            <div className="text-sm font-medium text-[#64FFDA] mb-2">
                              Tier 1
                            </div>{" "}
                            <div className="text-3xl font-bold text-[#E8EEF2]">99.99%</div>{" "}
                            <div className="text-xs text-[#A0B1C0] mt-1">Enterprise-grade</div>{" "}
                          </CardContent>{" "}
                        </Card>{" "}
                      </div>{" "}
                      <div className="mt-6 p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                        {" "}
                        <p className="text-sm text-[#A0B1C0]">
                          {" "}
                          <strong>Scheduled Maintenance:</strong> We may perform scheduled
                          maintenance with 72 hours' notice (extended from 48 hours for Digital
                          Assets Track). Scheduled maintenance does not count toward downtime.
                        </p>{" "}
                      </div>{" "}
                      <div className="space-y-3 mt-6">
                        {" "}
                        <h4 className="font-semibold text-[#E8EEF2]">
                          SLA Credits (Digital Assets Track)
                        </h4>{" "}
                        <p className="text-sm text-[#A0B1C0] mb-3">
                          {" "}
                          Higher service credits reflect the critical nature of digital asset and
                          financial operations:
                        </p>{" "}
                        <div className="grid md:grid-cols-3 gap-3">
                          {" "}
                          <Card className="bg-[#0D1117] border-amber-500/30">
                            {" "}
                            <CardContent className="p-4">
                              {" "}
                              <div className="text-sm font-medium text-amber-400 mb-1">
                                99.0% - 99.9%
                              </div>{" "}
                              <div className="text-2xl font-bold text-[#E8EEF2]">10%</div>{" "}
                              <div className="text-xs text-[#A0B1C0] mt-1">Service credit</div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                          <Card className="bg-[#0D1117] border-orange-500/30">
                            {" "}
                            <CardContent className="p-4">
                              {" "}
                              <div className="text-sm font-medium text-orange-400 mb-1">
                                98.0% - 99.0%
                              </div>{" "}
                              <div className="text-2xl font-bold text-[#E8EEF2]">25%</div>{" "}
                              <div className="text-xs text-[#A0B1C0] mt-1">Service credit</div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                          <Card className="bg-[#0D1117] border-red-500/30">
                            {" "}
                            <CardContent className="p-4">
                              {" "}
                              <div className="text-sm font-medium text-red-400 mb-1">
                                &lt; 98.0%
                              </div>{" "}
                              <div className="text-2xl font-bold text-[#E8EEF2]">50%</div>{" "}
                              <div className="text-xs text-[#A0B1C0] mt-1">Service credit</div>{" "}
                            </CardContent>{" "}
                          </Card>{" "}
                        </div>{" "}
                        <div className="p-4 rounded-lg bg-[#64FFDA]/10 border border-[#64FFDA]/30 mt-4">
                          {" "}
                          <p className="text-sm text-[#A0B1C0]">
                            {" "}
                            <strong className="text-[#64FFDA]">Tier 1 Ultimate:</strong> Custom SLA
                            with up to 100% credit for prolonged outages.
                          </p>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
                <Card className="bg-[#1A2332] border-[#2D3F54]">
                  {" "}
                  <CardHeader>
                    {" "}
                    <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                      {" "}
                      <MessageSquare className="h-5 w-5 text-[#64FFDA]" /> Support Response Times
                      (Digital Assets Track)
                    </CardTitle>{" "}
                  </CardHeader>{" "}
                  <CardContent>
                    {" "}
                    <div className="space-y-6">
                      {" "}
                      <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                        {" "}
                        <h5 className="font-semibold text-[#E8EEF2] mb-2">Support Channels</h5>{" "}
                        <ul className="text-sm text-[#A0B1C0] space-y-1">
                          {" "}
                          <li>• Email: support@halogate.io</li> <li>• Platform ticketing system</li>{" "}
                          <li>
                            • <strong>Dedicated Slack/Teams channel</strong> (Global & Tier 1 tiers)
                          </li>{" "}
                          <li>
                            • <strong>Direct phone support</strong> (Tier 1 only)
                          </li>{" "}
                        </ul>{" "}
                      </div>{" "}
                      <div className="space-y-4">
                        {" "}
                        <h5 className="font-semibold text-[#E8EEF2]">
                          Protocol / Exchange Response Times
                        </h5>{" "}
                        <div className="grid md:grid-cols-2 gap-3">
                          {" "}
                          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                            {" "}
                            <div className="font-semibold text-red-400 mb-1">Critical</div>{" "}
                            <p className="text-2xl font-bold text-[#E8EEF2]">2 hours</p>{" "}
                            <p className="text-xs text-[#A0B1C0] mt-1">
                              Platform down (business hours)
                            </p>{" "}
                          </div>{" "}
                          <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/30">
                            {" "}
                            <div className="font-semibold text-orange-400 mb-1">High</div>{" "}
                            <p className="text-2xl font-bold text-[#E8EEF2]">4 hours</p>{" "}
                            <p className="text-xs text-[#A0B1C0] mt-1">Major feature broken</p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <h5 className="font-semibold text-[#E8EEF2] mt-6">
                          Global Tier Response Times
                        </h5>{" "}
                        <div className="grid md:grid-cols-4 gap-3">
                          {" "}
                          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30">
                            {" "}
                            <div className="text-xs font-semibold text-red-400 mb-1">
                              Critical
                            </div>{" "}
                            <p className="text-xl font-bold text-[#E8EEF2]">1 hour</p>{" "}
                          </div>{" "}
                          <div className="p-3 rounded-lg bg-orange-500/10 border border-orange-500/30">
                            {" "}
                            <div className="text-xs font-semibold text-orange-400 mb-1">
                              High
                            </div>{" "}
                            <p className="text-xl font-bold text-[#E8EEF2]">2 hours</p>{" "}
                          </div>{" "}
                          <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                            {" "}
                            <div className="text-xs font-semibold text-yellow-400 mb-1">
                              Medium
                            </div>{" "}
                            <p className="text-xl font-bold text-[#E8EEF2]">6 hours</p>{" "}
                          </div>{" "}
                          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
                            {" "}
                            <div className="text-xs font-semibold text-blue-400 mb-1">Low</div>{" "}
                            <p className="text-xl font-bold text-[#E8EEF2]">12 hours</p>{" "}
                          </div>{" "}
                        </div>{" "}
                        <h5 className="font-semibold text-[#E8EEF2] mt-6">
                          Tier 1 Ultimate Response Times
                        </h5>{" "}
                        <div className="p-4 rounded-lg bg-[#64FFDA]/10 border border-[#64FFDA]/30">
                          {" "}
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                            {" "}
                            <div>
                              {" "}
                              <div className="text-xs text-[#A0B1C0] mb-1">Critical</div>{" "}
                              <div className="text-2xl font-bold text-[#64FFDA]">15 min</div>{" "}
                              <div className="text-xs text-[#A0B1C0] mt-1">24/7</div>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="text-xs text-[#A0B1C0] mb-1">High</div>{" "}
                              <div className="text-2xl font-bold text-[#64FFDA]">30 min</div>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="text-xs text-[#A0B1C0] mb-1">Medium</div>{" "}
                              <div className="text-2xl font-bold text-[#64FFDA]">2 hours</div>{" "}
                            </div>{" "}
                            <div>
                              {" "}
                              <div className="text-xs text-[#A0B1C0] mb-1">Low</div>{" "}
                              <div className="text-2xl font-bold text-[#64FFDA]">4 hours</div>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                      </div>{" "}
                    </div>{" "}
                  </CardContent>{" "}
                </Card>{" "}
              </TabsContent>{" "}
            </Tabs>{" "}
          </div>{" "}
        </section>{" "}
        {/* COMMON SECTIONS */}
        <section className="py-12 px-4 sm:px-6 border-t border-[#2D3F54]">
          {" "}
          <div className="max-w-6xl mx-auto space-y-8">
            {" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                  {" "}
                  <Shield className="h-5 w-5 text-[#64FFDA]" /> Exclusions from SLA
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <p className="text-[#A0B1C0] mb-4">
                  {" "}
                  The following do NOT count as downtime for SLA calculation purposes:
                </p>{" "}
                <div className="grid md:grid-cols-2 gap-3">
                  {" "}
                  {[
                    "Scheduled maintenance (with advance notice)",
                    "DDoS attacks or security incidents beyond our control",
                    "Customer misconfigurations or API abuse",
                    "Third-party service failures (AWS outages, DNS providers)",
                    "Force majeure events (natural disasters, wars, pandemics)",
                    "Government actions or internet backbone failures",
                    "Issues caused by customer's network or equipment",
                    "Blockchain network issues (Digital Assets Track only: chain forks, consensus failures)",
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-[#0D1117]/50">
                      {" "}
                      <CheckCircle2 className="h-4 w-4 text-[#64FFDA] mt-0.5 flex-shrink-0" />{" "}
                      <span className="text-sm text-[#A0B1C0]">{item}</span>{" "}
                    </div>
                  ))}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                  {" "}
                  <TrendingUp className="h-5 w-5 text-[#64FFDA]" /> Uptime Measurement Methodology
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-4">
                  {" "}
                  <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                    {" "}
                    <h5 className="font-semibold text-[#E8EEF2] mb-2">Calculation Formula</h5>{" "}
                    <code className="text-sm text-[#64FFDA] block p-3 rounded bg-[#0D1117] border border-[#2D3F54]">
                      {" "}
                      Uptime % = (Total Minutes in Month - Downtime Minutes) / Total Minutes × 100
                    </code>{" "}
                  </div>{" "}
                  <div className="grid md:grid-cols-2 gap-4">
                    {" "}
                    <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                      {" "}
                      <h5 className="font-semibold text-[#E8EEF2] mb-2">
                        What Counts as Downtime
                      </h5>{" "}
                      <ul className="text-sm text-[#A0B1C0] space-y-1">
                        {" "}
                        <li>• Platform inaccessible for &gt;5 consecutive minutes</li>{" "}
                        <li>• Returning 5xx errors consistently</li>{" "}
                        <li>• Core features completely unavailable</li>{" "}
                        <li>• Data processing failures affecting &gt;10% of users</li>{" "}
                      </ul>{" "}
                    </div>{" "}
                    <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                      {" "}
                      <h5 className="font-semibold text-[#E8EEF2] mb-2">Monitoring</h5>{" "}
                      <ul className="text-sm text-[#A0B1C0] space-y-1">
                        {" "}
                        <li>• Independent third-party monitoring (Pingdom/StatusPage.io)</li>{" "}
                        <li>• Synthetic monitoring from 10+ global locations</li>{" "}
                        <li>• Real user monitoring (RUM) for actual performance</li>{" "}
                        <li>• API endpoint health checks every 60 seconds</li>{" "}
                      </ul>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                  {" "}
                  <DollarSign className="h-5 w-5 text-[#64FFDA]" /> How to Claim SLA Credits
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <div className="space-y-4">
                  {" "}
                  <p className="text-[#A0B1C0]">
                    {" "}
                    If we fail to meet our SLA commitments, you may request service credits by
                    following this process:
                  </p>{" "}
                  <div className="grid md:grid-cols-4 gap-4">
                    {" "}
                    <div className="text-center p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                      {" "}
                      <div className="text-3xl font-bold text-[#64FFDA] mb-2">1</div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        Email{" "}
                        <a
                          href="mailto:partners@halogate.io"
                          className="text-[#64FFDA] hover:underline"
                          data-testid="link-email-support-sla-credit"
                        >
                          partners@halogate.io
                        </a>{" "}
                        with "SLA Credit Request" in subject
                      </div>{" "}
                    </div>{" "}
                    <div className="text-center p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                      {" "}
                      <div className="text-3xl font-bold text-[#64FFDA] mb-2">2</div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        Include dates/times of downtime or missed response SLA
                      </div>{" "}
                    </div>{" "}
                    <div className="text-center p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                      {" "}
                      <div className="text-3xl font-bold text-[#64FFDA] mb-2">3</div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        We verify via monitoring logs and internal records
                      </div>{" "}
                    </div>{" "}
                    <div className="text-center p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                      {" "}
                      <div className="text-3xl font-bold text-[#64FFDA] mb-2">4</div>{" "}
                      <div className="text-sm text-[#A0B1C0]">
                        {" "}
                        Credit issued within 15 business days
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                    {" "}
                    <h5 className="font-semibold text-[#E8EEF2] mb-2">Credit Application</h5>{" "}
                    <ul className="text-sm text-[#A0B1C0] space-y-1">
                      {" "}
                      <li>
                        • <strong>Account credit (default):</strong> Applied to next invoice
                      </li>{" "}
                      <li>
                        • <strong>Invoice reduction:</strong> Deducted from current billing period
                      </li>{" "}
                      <li>
                        • <strong>Check/wire refund:</strong> Available if account is closed
                      </li>{" "}
                    </ul>{" "}
                  </div>{" "}
                  <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                    {" "}
                    <div className="flex items-start gap-2">
                      {" "}
                      <AlertTriangle className="h-5 w-5 text-amber-400 mt-0.5 flex-shrink-0" />{" "}
                      <div className="text-sm">
                        {" "}
                        <p className="font-semibold text-amber-400 mb-1">
                          Important Limitations
                        </p>{" "}
                        <ul className="text-[#A0B1C0] space-y-1">
                          {" "}
                          <li>• Credits must be requested within 30 days of the incident</li>{" "}
                          <li>• Credits are your sole remedy for SLA breaches</li>{" "}
                          <li>• Maximum credit: 50% of monthly fees (100% for Tier 1 Ultimate)</li>{" "}
                          <li>• Credits cannot be exchanged for cash</li>{" "}
                        </ul>{" "}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
            <Card className="bg-[#1A2332] border-[#2D3F54]">
              {" "}
              <CardHeader>
                {" "}
                <CardTitle className="text-[#E8EEF2] flex items-center gap-2">
                  {" "}
                  <Mail className="h-5 w-5 text-[#64FFDA]" /> Contact & Questions
                </CardTitle>{" "}
              </CardHeader>{" "}
              <CardContent>
                {" "}
                <p className="text-[#A0B1C0] mb-4">
                  {" "}
                  For questions about this Service Level Agreement or to report service issues:
                </p>{" "}
                <div className="p-4 rounded-lg bg-[#0D1117]/50 border border-[#2D3F54]">
                  {" "}
                  <div className="font-medium text-[#E8EEF2] mb-2">Halogate Support Team</div>{" "}
                  <p className="text-sm">
                    Email:{" "}
                    <a
                      href="mailto:support@halogate.io"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-email-support-contact"
                    >
                      support@halogate.io
                    </a>
                  </p>{" "}
                  <p className="text-sm mt-2">
                    Status Page:{" "}
                    <a
                      href="https://status.halogate.io"
                      className="text-[#64FFDA] hover:underline"
                      data-testid="link-status-page"
                    >
                      status.halogate.io
                    </a>
                  </p>{" "}
                  <p className="text-sm mt-2">Dallas, TX 75228, United States</p>{" "}
                  <p className="text-sm mt-2 text-[#64FFDA]">
                    Governing Law: State of Texas, USA
                  </p>{" "}
                </div>{" "}
              </CardContent>{" "}
            </Card>{" "}
          </div>{" "}
        </section>{" "}
      </div>{" "}
    </PublicLayout>
  );
}
