import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { GlossaryTerm } from "@/components/ui/GlossaryTerm";
import { PageBreadcrumb } from "@/components/navigation/PageBreadcrumb";
import { GriotActionButton } from "@/components/griot/GriotActionButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClassificationBadge } from "@/components/data-inventory/ClassificationBadge";
import { StorageLocationBadge } from "@/components/data-inventory/StorageLocationBadge";
import { DataFlowMap } from "@/components/data-inventory/DataFlowMap";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Plus, Search, Edit, Trash2, Database, GitBranch, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import type { DataInventoryItem, InsertDataInventoryItem } from "@shared/schema";
import { insertDataInventorySchema } from "@shared/schema";

export default function DataInventory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DataInventoryItem | null>(null);
  const { toast } = useToast();

  const { data: inventoryItems, isLoading } = useQuery<DataInventoryItem[]>({
    queryKey: ["/api/data-inventory"],
  });

  const form = useForm<InsertDataInventoryItem>({
    resolver: zodResolver(insertDataInventorySchema),
    defaultValues: {
      category: "",
      dataType: "",
      examples: "",
      storageLocation: "off_chain",
      classification: "internal",
      retentionPeriod: "",
      legalBasis: "",
      dataController: "",
      processingPurpose: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertDataInventoryItem) => {
      return apiRequest("POST", "/api/data-inventory", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-inventory"] });
      setIsAddDialogOpen(false);
      form.reset();
      toast({
        title: "Data Category Added",
        description: "The data category has been added to the inventory.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to add data category.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InsertDataInventoryItem }) => {
      return apiRequest("PATCH", `/api/data-inventory/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-inventory"] });
      setEditingItem(null);
      form.reset();
      toast({
        title: "Data Category Updated",
        description: "The data category updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update data category.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/data-inventory/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/data-inventory"] });
      toast({
        title: "Data Category Deleted",
        description: "The data category removed from the",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete data category.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertDataInventoryItem) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (item: DataInventoryItem) => {
    setEditingItem(item);
    form.reset({
      category: item.category,
      dataType: item.dataType,
      examples: item.examples || "",
      storageLocation: item.storageLocation as any,
      classification: item.classification as any,
      retentionPeriod: item.retentionPeriod,
      legalBasis: item.legalBasis || "",
      dataController: item.dataController || "",
      processingPurpose: item.processingPurpose || "",
    });
  };

  const filteredItems = inventoryItems?.filter(
    (item) =>
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.dataType.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      {" "}
      <PageBreadcrumb className="mb-4" /> {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {" "}
        <div>
          {" "}
          <h1 className="text-3xl font-semibold">Data Inventory</h1>{" "}
          <p className="text-muted-foreground mt-1">
            Map data assets, processing purposes, and cross-border flows for{" "}
            <GlossaryTerm termKey="gdpr">GDPR</GlossaryTerm> Art. 30 and{" "}
            <GlossaryTerm termKey="ndpa">NDPA</GlossaryTerm>
          </p>{" "}
        </div>{" "}
        <GriotActionButton
          actionId="data_inventory.classify"
          label="Classify asset"
          context={{ module: "data_inventory" }}
        />{" "}
      </div>{" "}
      <Tabs defaultValue="categories" className="w-full">
        {" "}
        <TabsList data-testid="tabs-data-inventory">
          {" "}
          <TabsTrigger value="categories" data-testid="tab-categories">
            {" "}
            <Database className="h-4 w-4 mr-2" /> Categories
          </TabsTrigger>{" "}
          <TabsTrigger value="data-flow" data-testid="tab-data-flow">
            {" "}
            <GitBranch className="h-4 w-4 mr-2" /> Data Flow
          </TabsTrigger>{" "}
        </TabsList>{" "}
        <TabsContent value="categories" className="mt-6 space-y-6">
          {" "}
          <div className="flex justify-end">
            {" "}
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              {" "}
              <DialogTrigger asChild>
                <Button data-testid="button-add-data-category">
                  {" "}
                  <Plus className="h-4 w-4 mr-2" /> Add Category
                </Button>
              </DialogTrigger>{" "}
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                {" "}
                <DialogHeader>
                  {" "}
                  <DialogTitle>Add Data Category</DialogTitle>{" "}
                  <DialogDescription>
                    {" "}
                    Define a new data category for your privacy inventory
                  </DialogDescription>{" "}
                </DialogHeader>{" "}
                <Form {...form}>
                  {" "}
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    {" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Category</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., Strictly PII"
                                {...field}
                                data-testid="input-category"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="dataType"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Data Type</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., Email Address"
                                {...field}
                                data-testid="input-data-type"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <FormField
                      control={form.control}
                      name="examples"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Examples</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Input
                              placeholder="e.g., john@example.com"
                              {...field}
                              value={field.value ?? ""}
                              data-testid="input-examples"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={form.control}
                        name="storageLocation"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Storage Location</FormLabel>{" "}
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-storage-location">
                                  {" "}
                                  <SelectValue placeholder="Select location" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="on_chain">On-Chain</SelectItem>{" "}
                                <SelectItem value="off_chain">Off-Chain</SelectItem>{" "}
                                <SelectItem value="hybrid">Hybrid</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="classification"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Classification</FormLabel>{" "}
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              {" "}
                              <FormControl>
                                {" "}
                                <SelectTrigger data-testid="select-classification">
                                  {" "}
                                  <SelectValue placeholder="Select classification" />{" "}
                                </SelectTrigger>{" "}
                              </FormControl>{" "}
                              <SelectContent>
                                {" "}
                                <SelectItem value="public">Public</SelectItem>{" "}
                                <SelectItem value="internal">Internal</SelectItem>{" "}
                                <SelectItem value="confidential">Confidential</SelectItem>{" "}
                                <SelectItem value="secret">Secret</SelectItem>{" "}
                              </SelectContent>{" "}
                            </Select>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <div className="grid gap-4 md:grid-cols-2">
                      {" "}
                      <FormField
                        control={form.control}
                        name="retentionPeriod"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Retention Period</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., 5 Years"
                                {...field}
                                data-testid="input-retention"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                      <FormField
                        control={form.control}
                        name="legalBasis"
                        render={({ field }) => (
                          <FormItem>
                            {" "}
                            <FormLabel>Legal Basis</FormLabel>{" "}
                            <FormControl>
                              {" "}
                              <Input
                                placeholder="e.g., Consent, Contract"
                                {...field}
                                value={field.value ?? ""}
                                data-testid="input-legal-basis"
                              />{" "}
                            </FormControl>{" "}
                            <FormMessage />{" "}
                          </FormItem>
                        )}
                      />{" "}
                    </div>{" "}
                    <FormField
                      control={form.control}
                      name="processingPurpose"
                      render={({ field }) => (
                        <FormItem>
                          {" "}
                          <FormLabel>Processing Purpose</FormLabel>{" "}
                          <FormControl>
                            {" "}
                            <Textarea
                              placeholder="Describe the purpose of processing this data..."
                              {...field}
                              value={field.value ?? ""}
                              data-testid="textarea-purpose"
                            />{" "}
                          </FormControl>{" "}
                          <FormMessage />{" "}
                        </FormItem>
                      )}
                    />{" "}
                    <div className="flex justify-end gap-2">
                      {" "}
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsAddDialogOpen(false)}
                      >
                        {" "}
                        Cancel
                      </Button>{" "}
                      <Button
                        type="submit"
                        disabled={createMutation.isPending}
                        data-testid="button-submit-category"
                      >
                        {" "}
                        {createMutation.isPending ? "Adding..." : "Add Category"}
                      </Button>{" "}
                    </div>{" "}
                  </form>{" "}
                </Form>{" "}
              </DialogContent>{" "}
            </Dialog>{" "}
          </div>{" "}
          {/* Search */}
          <Card>
            {" "}
            <CardContent className="pt-6">
              {" "}
              <div className="relative">
                {" "}
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />{" "}
                <Input
                  placeholder="Search data categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                  data-testid="input-search-inventory"
                />{" "}
              </div>{" "}
            </CardContent>{" "}
          </Card>{" "}
          {/* Data Inventory Table */}
          <Card>
            {" "}
            <CardHeader>
              {" "}
              <CardTitle>Data Categories</CardTitle>{" "}
              <CardDescription>
                {" "}
                {filteredItems?.length || 0} categories mapped
              </CardDescription>{" "}
            </CardHeader>{" "}
            <CardContent>
              {" "}
              {isLoading ? (
                <div className="space-y-4">
                  {" "}
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : filteredItems && filteredItems.length > 0 ? (
                <div className="overflow-x-auto">
                  {" "}
                  <Table>
                    {" "}
                    <TableHeader>
                      {" "}
                      <TableRow>
                        {" "}
                        <TableHead>Category</TableHead> <TableHead>Data Type</TableHead>{" "}
                        <TableHead>Storage</TableHead> <TableHead>Classification</TableHead>{" "}
                        <TableHead>Retention</TableHead>{" "}
                        <TableHead className="text-right">Actions</TableHead>{" "}
                      </TableRow>{" "}
                    </TableHeader>{" "}
                    <TableBody>
                      {" "}
                      {filteredItems.map((item) => (
                        <TableRow key={item.id} data-testid={`row-inventory-${item.id}`}>
                          {" "}
                          <TableCell className="font-medium">{item.category}</TableCell>{" "}
                          <TableCell>{item.dataType}</TableCell>{" "}
                          <TableCell>
                            {" "}
                            <StorageLocationBadge location={item.storageLocation as any} />{" "}
                          </TableCell>{" "}
                          <TableCell>
                            {" "}
                            <ClassificationBadge classification={item.classification as any} />{" "}
                          </TableCell>{" "}
                          <TableCell className="text-muted-foreground">
                            {" "}
                            {item.retentionPeriod}
                          </TableCell>{" "}
                          <TableCell className="text-right">
                            {" "}
                            <div className="flex justify-end gap-1">
                              {" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(item)}
                                data-testid={`button-edit-inventory-${item.id}`}
                              >
                                {" "}
                                <Edit className="h-4 w-4" />{" "}
                              </Button>{" "}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => deleteMutation.mutate(item.id)}
                                data-testid={`button-delete-inventory-${item.id}`}
                                aria-label={`Delete inventory item ${item.name}`}
                              >
                                {" "}
                                <Trash2 className="h-4 w-4" />{" "}
                              </Button>{" "}
                            </div>{" "}
                          </TableCell>{" "}
                        </TableRow>
                      ))}
                    </TableBody>{" "}
                  </Table>{" "}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  {" "}
                  <p>No data categories defined yet</p>{" "}
                  <p className="text-sm mt-1"> Start mapping your data by adding categories</p>{" "}
                </div>
              )}
            </CardContent>{" "}
          </Card>{" "}
        </TabsContent>{" "}
        <TabsContent value="data-flow" className="mt-6">
          {" "}
          <DataFlowMap />{" "}
        </TabsContent>{" "}
      </Tabs>{" "}
      {/* Edit Dialog */}
      <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
        {" "}
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {" "}
          <DialogHeader>
            {" "}
            <DialogTitle>Edit Data Category</DialogTitle>{" "}
            <DialogDescription> Update the data category details</DialogDescription>{" "}
          </DialogHeader>{" "}
          <Form {...form}>
            {" "}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {" "}
              <div className="grid gap-4 md:grid-cols-2">
                {" "}
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Category</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input {...field} data-testid="input-edit-category" />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="dataType"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Data Type</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input {...field} data-testid="input-edit-data-type" />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="examples"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Examples</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        data-testid="input-edit-examples"
                      />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="grid gap-4 md:grid-cols-2">
                {" "}
                <FormField
                  control={form.control}
                  name="storageLocation"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Storage Location</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger>
                            {" "}
                            <SelectValue />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="on_chain">On-Chain</SelectItem>{" "}
                          <SelectItem value="off_chain">Off-Chain</SelectItem>{" "}
                          <SelectItem value="hybrid">Hybrid</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="classification"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Classification</FormLabel>{" "}
                      <Select onValueChange={field.onChange} value={field.value}>
                        {" "}
                        <FormControl>
                          {" "}
                          <SelectTrigger>
                            {" "}
                            <SelectValue />{" "}
                          </SelectTrigger>{" "}
                        </FormControl>{" "}
                        <SelectContent>
                          {" "}
                          <SelectItem value="public">Public</SelectItem>{" "}
                          <SelectItem value="internal">Internal</SelectItem>{" "}
                          <SelectItem value="confidential">Confidential</SelectItem>{" "}
                          <SelectItem value="secret">Secret</SelectItem>{" "}
                        </SelectContent>{" "}
                      </Select>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <div className="grid gap-4 md:grid-cols-2">
                {" "}
                <FormField
                  control={form.control}
                  name="retentionPeriod"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Retention Period</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input {...field} />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
                <FormField
                  control={form.control}
                  name="legalBasis"
                  render={({ field }) => (
                    <FormItem>
                      {" "}
                      <FormLabel>Legal Basis</FormLabel>{" "}
                      <FormControl>
                        {" "}
                        <Input {...field} value={field.value ?? ""} />{" "}
                      </FormControl>{" "}
                      <FormMessage />{" "}
                    </FormItem>
                  )}
                />{" "}
              </div>{" "}
              <FormField
                control={form.control}
                name="processingPurpose"
                render={({ field }) => (
                  <FormItem>
                    {" "}
                    <FormLabel>Processing Purpose</FormLabel>{" "}
                    <FormControl>
                      {" "}
                      <Textarea {...field} value={field.value ?? ""} />{" "}
                    </FormControl>{" "}
                    <FormMessage />{" "}
                  </FormItem>
                )}
              />{" "}
              <div className="flex justify-end gap-2">
                {" "}
                <Button type="button" variant="outline" onClick={() => setEditingItem(null)}>
                  {" "}
                  Cancel
                </Button>{" "}
                <Button
                  type="submit"
                  disabled={updateMutation.isPending}
                  data-testid="button-save-category"
                >
                  {" "}
                  {updateMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>{" "}
              </div>{" "}
            </form>{" "}
          </Form>{" "}
        </DialogContent>{" "}
      </Dialog>{" "}
      {/* Related Tools */}
      <Card className="mt-6">
        {" "}
        <CardHeader>
          {" "}
          <CardTitle className="text-lg">Related Tools</CardTitle>{" "}
          <CardDescription>Navigate to related privacy management tools</CardDescription>{" "}
        </CardHeader>{" "}
        <CardContent>
          {" "}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {" "}
            <Link href="/sovereign/inventory">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-crypto-shredding"
              >
                {" "}
                <div>
                  <p className="font-medium">Crypto-Shredding</p>
                  <p className="text-sm text-muted-foreground">Secure data destruction workflows</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/sovereign/rights">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-dsar"
              >
                {" "}
                <div>
                  <p className="font-medium">DSAR Management</p>
                  <p className="text-sm text-muted-foreground">Data subject access requests</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/sovereign/transparency">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-privacy-portal"
              >
                {" "}
                <div>
                  <p className="font-medium">Privacy Portal</p>
                  <p className="text-sm text-muted-foreground">Self-service privacy center</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
            <Link href="/policy-workspace">
              {" "}
              <div
                className="flex items-center justify-between p-4 rounded-lg border hover-elevate cursor-pointer"
                data-testid="link-related-policy-workspace"
              >
                {" "}
                <div>
                  <p className="font-medium">Policy Workspace</p>
                  <p className="text-sm text-muted-foreground">Privacy policy management</p>
                </div>{" "}
                <ArrowRight className="h-4 w-4 text-muted-foreground" />{" "}
              </div>{" "}
            </Link>{" "}
          </div>{" "}
        </CardContent>{" "}
      </Card>{" "}
    </div>
  );
}
