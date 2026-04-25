import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  Clock,
  Download,
  Star,
  Search,
  Eye,
  ChevronRight,
  Globe,
  Building2,
  Shield,
  Scale,
  Calendar,
  FileCheck,
  Layers,
  Filter,
  AlertTriangle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PolicyTemplate {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  industry?: string;
  jurisdiction?: string;
  framework: string;
  version: string;
  lastUpdated: string;
  sections: number;
  wordCount: number;
  complexity: "basic" | "intermediate" | "advanced";
  description: string;
  applicableTo: string[];
  requiredFor: string[];
  relatedTemplates: string[];
  downloadCount: number;
  rating: number;
  tags: string[];
}

interface TemplatesResponse {
  templates: PolicyTemplate[];
  total: number;
  allTotal: number;
}

interface CategoriesResponse {
  categories: { category: string; count: number; avgRating: number }[];
  subcategories: { subcategory: string; count: number }[];
}

const complexityColors: Record<string, string> = {
  basic: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  intermediate: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
  advanced: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
};

const categoryIcons: Record<string, typeof FileText> = {
  "Core Privacy": Shield,
  "Jurisdiction-Specific": Globe,
  "Industry-Specific": Building2,
  "Data Subject Rights": FileCheck,
  "Technical & Security": Scale,
  "Specialized Topics": Layers,
};

export function PolicyTemplatesTab() {
  const { toast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<PolicyTemplate | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [subcategoryFilter, setSubcategoryFilter] = useState<string>("all");
  const [complexityFilter, setComplexityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("downloads");

  const {
    data: templatesData,
    isLoading,
    isError,
  } = useQuery<TemplatesResponse>({
    queryKey: ["/api/template-library/policies", sortBy],
    queryFn: async () => {
      const res = await fetch(`/api/template-library/policies?sort=${encodeURIComponent(sortBy)}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
  });

  const { data: categoriesData } = useQuery<CategoriesResponse>({
    queryKey: ["/api/template-library/policies/categories"],
  });

  const templates = templatesData?.templates || [];
  const categories = categoriesData?.categories || [];
  const subcategories = categoriesData?.subcategories || [];

  const filteredTemplates = templates.filter((t) => {
    if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
    if (subcategoryFilter !== "all" && t.subcategory !== subcategoryFilter) return false;
    if (complexityFilter !== "all" && t.complexity !== complexityFilter) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        t.name.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.framework.toLowerCase().includes(query) ||
        t.category.toLowerCase().includes(query) ||
        t.subcategory.toLowerCase().includes(query) ||
        t.tags.some((tag) => tag.toLowerCase().includes(query))
      );
    }
    return true;
  });

  const sortedTemplates = [...filteredTemplates].sort((a, b) => {
    if (sortBy === "downloads") return b.downloadCount - a.downloadCount;
    if (sortBy === "rating") return b.rating - a.rating;
    if (sortBy === "recent")
      return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
    return 0;
  });

  const renderRating = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {" "}
        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />{" "}
        <span className="text-sm font-medium">{rating.toFixed(1)}</span>{" "}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <p className="text-muted-foreground">
            {" "}
            {templatesData?.allTotal || 0} professionally-drafted privacy policy templates
          </p>{" "}
        </div>{" "}
      </div>{" "}
      {categoriesData && (
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
          {" "}
          {categories.map(({ category, count, avgRating }) => {
            const IconComponent = categoryIcons[category] || FileText;
            return (
              <Card
                key={category}
                className={`cursor-pointer transition-colors ${categoryFilter === category ? "border-primary bg-primary/5" : "hover-elevate"}`}
                onClick={() => {
                  setCategoryFilter(categoryFilter === category ? "all" : category);
                  setSubcategoryFilter("all");
                }}
                data-testid={`card-category-${category.replace(/\s+/g, "-").toLowerCase()}`}
              >
                {" "}
                <CardContent className="p-4">
                  {" "}
                  <div className="flex items-center gap-3">
                    {" "}
                    <div className="p-2 rounded-md bg-primary/10">
                      {" "}
                      <IconComponent className="h-4 w-4 text-primary" />{" "}
                    </div>{" "}
                    <div className="flex-1 min-w-0">
                      {" "}
                      <p className="text-sm font-medium truncate">{category}</p>{" "}
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {" "}
                        <span>{count} templates</span>{" "}
                        {avgRating > 0 && (
                          <>
                            {" "}
                            <span className="text-muted-foreground/50">|</span>{" "}
                            <div className="flex items-center gap-0.5">
                              {" "}
                              <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />{" "}
                              {avgRating.toFixed(1)}
                            </div>{" "}
                          </>
                        )}
                      </div>{" "}
                    </div>{" "}
                  </div>{" "}
                </CardContent>{" "}
              </Card>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-4 flex-wrap">
        {" "}
        <div className="relative flex-1 min-w-[200px] max-w-md">
          {" "}
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
          <Input
            placeholder="Search templates by name, description, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-templates"
          />{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Filter className="h-4 w-4 text-muted-foreground" />{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Label className="text-sm text-muted-foreground">Category:</Label>{" "}
          <Select
            value={categoryFilter}
            onValueChange={(v) => {
              setCategoryFilter(v);
              setSubcategoryFilter("all");
            }}
          >
            {" "}
            <SelectTrigger className="w-[180px]" data-testid="select-category-filter">
              {" "}
              <SelectValue placeholder="All Categories" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Categories</SelectItem>{" "}
              {categories.map((c) => (
                <SelectItem key={c.category} value={c.category}>
                  {c.category}
                </SelectItem>
              ))}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        {categoryFilter !== "all" && (
          <div className="flex items-center gap-2">
            {" "}
            <Label className="text-sm text-muted-foreground">Subcategory:</Label>{" "}
            <Select value={subcategoryFilter} onValueChange={setSubcategoryFilter}>
              {" "}
              <SelectTrigger className="w-[180px]" data-testid="select-subcategory-filter">
                {" "}
                <SelectValue placeholder="All Subcategories" />{" "}
              </SelectTrigger>{" "}
              <SelectContent>
                {" "}
                <SelectItem value="all">All Subcategories</SelectItem>{" "}
                {subcategories
                  .filter((s) => filteredTemplates.some((t) => t.subcategory === s.subcategory))
                  .map((s) => (
                    <SelectItem key={s.subcategory} value={s.subcategory}>
                      {s.subcategory}
                    </SelectItem>
                  ))}
              </SelectContent>{" "}
            </Select>{" "}
          </div>
        )}
        <div className="flex items-center gap-2">
          {" "}
          <Label className="text-sm text-muted-foreground">Complexity:</Label>{" "}
          <Select value={complexityFilter} onValueChange={setComplexityFilter}>
            {" "}
            <SelectTrigger className="w-[140px]" data-testid="select-complexity-filter">
              {" "}
              <SelectValue placeholder="All Levels" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="all">All Levels</SelectItem>{" "}
              <SelectItem value="basic">Basic</SelectItem>{" "}
              <SelectItem value="intermediate">Intermediate</SelectItem>{" "}
              <SelectItem value="advanced">Advanced</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        <div className="flex items-center gap-2">
          {" "}
          <Label className="text-sm text-muted-foreground">Sort:</Label>{" "}
          <Select value={sortBy} onValueChange={setSortBy}>
            {" "}
            <SelectTrigger className="w-[140px]" data-testid="select-sort">
              {" "}
              <SelectValue placeholder="Sort by" />{" "}
            </SelectTrigger>{" "}
            <SelectContent>
              {" "}
              <SelectItem value="downloads">Most Downloaded</SelectItem>{" "}
              <SelectItem value="rating">Highest Rated</SelectItem>{" "}
              <SelectItem value="recent">Recently Updated</SelectItem>{" "}
            </SelectContent>{" "}
          </Select>{" "}
        </div>{" "}
        <Badge variant="secondary" className="ml-auto">
          {" "}
          {sortedTemplates.length} template{sortedTemplates.length !== 1 ? "s" : ""}
        </Badge>{" "}
      </div>{" "}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <Skeleton className="h-5 w-3/4 mb-2" /> <Skeleton className="h-4 w-1/2" />{" "}
              </CardHeader>{" "}
              <CardContent className="space-y-4">
                {" "}
                <Skeleton className="h-10 w-full" /> <Skeleton className="h-4 w-2/3" />{" "}
              </CardContent>{" "}
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {" "}
          {sortedTemplates.map((template) => (
            <Card
              key={template.id}
              className="flex flex-col"
              data-testid={`card-template-${template.id}`}
            >
              {" "}
              <CardHeader className="pb-2">
                {" "}
                <div className="flex items-start justify-between gap-2">
                  {" "}
                  <div className="flex-1 min-w-0">
                    {" "}
                    <CardTitle className="text-base truncate">{template.name}</CardTitle>{" "}
                    <CardDescription className="flex items-center gap-1 mt-1">
                      {" "}
                      <FileText className="h-3 w-3" /> {template.framework}
                    </CardDescription>{" "}
                  </div>{" "}
                  <Badge variant="outline" className={complexityColors[template.complexity]}>
                    {" "}
                    {template.complexity}
                  </Badge>{" "}
                </div>{" "}
              </CardHeader>{" "}
              <CardContent className="flex-1 space-y-4">
                {" "}
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {template.description}
                </p>{" "}
                <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  {" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <Layers className="h-4 w-4" /> {template.sections} sections
                  </div>{" "}
                  <div className="flex items-center gap-1">
                    {" "}
                    <FileText className="h-4 w-4" /> {template.wordCount.toLocaleString()} words
                  </div>{" "}
                </div>{" "}
                <div className="flex flex-wrap items-center gap-2">
                  {" "}
                  <Badge variant="secondary" className="text-xs">
                    {" "}
                    {template.category}
                  </Badge>{" "}
                  <Badge variant="outline" className="text-xs">
                    {" "}
                    {template.subcategory}
                  </Badge>{" "}
                </div>{" "}
                <div className="flex items-center justify-between text-sm">
                  {" "}
                  <div className="flex items-center gap-4 text-muted-foreground">
                    {" "}
                    <div className="flex items-center gap-1">
                      {" "}
                      <Download className="h-3 w-3" /> {template.downloadCount.toLocaleString()}
                    </div>{" "}
                    {renderRating(template.rating)}
                  </div>{" "}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    {" "}
                    <Calendar className="h-3 w-3" /> v{template.version}
                  </div>{" "}
                </div>{" "}
              </CardContent>{" "}
              <div className="p-4 pt-0 flex gap-2">
                {" "}
                <Sheet
                  open={sheetOpen && selectedTemplate?.id === template.id}
                  onOpenChange={(open) => {
                    setSheetOpen(open);
                    if (!open) setSelectedTemplate(null);
                  }}
                >
                  {" "}
                  <SheetTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setSelectedTemplate(template);
                        setSheetOpen(true);
                      }}
                      data-testid={`button-view-template-${template.id}`}
                    >
                      {" "}
                      <Eye className="h-4 w-4 mr-1" /> Preview
                    </Button>
                  </SheetTrigger>{" "}
                  <SheetContent className="w-[400px] sm:w-[540px]">
                    {" "}
                    <SheetHeader>
                      {" "}
                      <SheetTitle>{template.name}</SheetTitle>{" "}
                      <SheetDescription>
                        {template.framework} | v{template.version}
                      </SheetDescription>{" "}
                    </SheetHeader>{" "}
                    <ScrollArea className="h-[calc(100vh-12rem)] mt-6">
                      {" "}
                      <div className="space-y-6 pr-4">
                        {" "}
                        <div>
                          {" "}
                          <h4 className="font-semibold mb-2">Description</h4>{" "}
                          <p className="text-sm text-muted-foreground">
                            {template.description}
                          </p>{" "}
                        </div>{" "}
                        <Separator />{" "}
                        <div className="grid grid-cols-2 gap-4">
                          {" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold mb-2">Template Details</h4>{" "}
                            <div className="space-y-2 text-sm">
                              {" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Category:</span>{" "}
                                <span>{template.category}</span>{" "}
                              </div>{" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Subcategory:</span>{" "}
                                <span>{template.subcategory}</span>{" "}
                              </div>{" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Sections:</span>{" "}
                                <span>{template.sections}</span>{" "}
                              </div>{" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Word Count:</span>{" "}
                                <span>{template.wordCount.toLocaleString()}</span>{" "}
                              </div>{" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Complexity:</span>{" "}
                                <Badge
                                  variant="outline"
                                  className={complexityColors[template.complexity]}
                                >
                                  {" "}
                                  {template.complexity}
                                </Badge>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                          <div>
                            {" "}
                            <h4 className="font-semibold mb-2">Statistics</h4>{" "}
                            <div className="space-y-2 text-sm">
                              {" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Downloads:</span>{" "}
                                <span>{template.downloadCount.toLocaleString()}</span>{" "}
                              </div>{" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Rating:</span>{" "}
                                {renderRating(template.rating)}
                              </div>{" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Version:</span>{" "}
                                <span>{template.version}</span>{" "}
                              </div>{" "}
                              <div className="flex justify-between">
                                {" "}
                                <span className="text-muted-foreground">Updated:</span>{" "}
                                <span>{template.lastUpdated}</span>{" "}
                              </div>{" "}
                            </div>{" "}
                          </div>{" "}
                        </div>{" "}
                        <Separator />{" "}
                        <div>
                          {" "}
                          <h4 className="font-semibold mb-3">Applicable To</h4>{" "}
                          <div className="flex flex-wrap gap-2">
                            {" "}
                            {template.applicableTo.map((item, i) => (
                              <Badge key={i} variant="secondary">
                                {item}
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                        <div>
                          {" "}
                          <h4 className="font-semibold mb-3">Required For Compliance</h4>{" "}
                          <div className="flex flex-wrap gap-2">
                            {" "}
                            {template.requiredFor.map((item, i) => (
                              <Badge key={i} variant="outline">
                                {item}
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                        <Separator />{" "}
                        <div>
                          {" "}
                          <h4 className="font-semibold mb-3">Tags</h4>{" "}
                          <div className="flex flex-wrap gap-2">
                            {" "}
                            {template.tags.map((tag, i) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>{" "}
                        </div>{" "}
                        <Button
                          className="w-full"
                          onClick={() => {
                            const content = `# ${template.name}\n\nCategory: ${template.category}\nFramework: ${template.framework}\nComplexity: ${template.complexity}\nSections: ${template.sections}\n\n${template.description}\n\n---\nGenerated by Halogate Policy Engine`;
                            const blob = new Blob([content], { type: "text/markdown" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${template.name.replace(/\s+/g, "_")}.md`;
                            a.click();
                            URL.revokeObjectURL(url);
                            toast({
                              title: "Downloaded",
                              description: `"${template.name}" template saved`,
                            });
                          }}
                          data-testid={`button-download-template-${template.id}`}
                        >
                          {" "}
                          <Download className="h-4 w-4 mr-2" /> Download Template
                        </Button>{" "}
                      </div>{" "}
                    </ScrollArea>{" "}
                  </SheetContent>{" "}
                </Sheet>{" "}
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => {
                    const content = `# ${template.name}\n\nCategory: ${template.category}\nFramework: ${template.framework}\nComplexity: ${template.complexity}\nSections: ${template.sections}\n\n${template.description}\n\n---\nGenerated by Halogate Policy Engine`;
                    const blob = new Blob([content], { type: "text/markdown" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${template.name.replace(/\s+/g, "_")}.md`;
                    a.click();
                    URL.revokeObjectURL(url);
                    toast({
                      title: "Downloaded",
                      description: `"${template.name}" template saved`,
                    });
                  }}
                  data-testid={`button-use-template-${template.id}`}
                >
                  {" "}
                  <Download className="h-4 w-4 mr-1" /> Download
                </Button>{" "}
              </div>{" "}
            </Card>
          ))}
        </div>
      )}
      {!isLoading && sortedTemplates.length === 0 && (
        <Card className="p-12">
          {" "}
          <div className="text-center space-y-2">
            {" "}
            <FileText className="h-12 w-12 mx-auto text-muted-foreground" />{" "}
            <h3 className="font-semibold">No templates found</h3>{" "}
            <p className="text-sm text-muted-foreground">
              Try adjusting your filters or search query
            </p>{" "}
          </div>{" "}
        </Card>
      )}
    </div>
  );
}

export default function PolicyTemplates() {
  return (
    <div className="space-y-6">
      {" "}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {" "}
        <div>
          {" "}
          <h1 className="text-2xl font-bold" data-testid="text-page-title">
            Policy Template Library
          </h1>{" "}
        </div>{" "}
      </div>{" "}
      <PolicyTemplatesTab />{" "}
    </div>
  );
}
