import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FolderOpen, BookOpen } from "lucide-react";
import PartnerResources from "./PartnerResources";
import PartnerDocs from "./PartnerDocs";

export default function PartnerResourcesHub() {
  return (
    <div className="flex flex-col flex-1 min-h-0" data-testid="page-partner-resources-hub">
      <Tabs defaultValue="resources" className="flex flex-col flex-1">
        <div
          className="sticky top-0 z-20 bg-background/95 backdrop-blur border-b border-border overflow-x-auto shrink-0"
          style={{ scrollbarWidth: "none" }}
        >
          <TabsList className="h-auto bg-transparent rounded-none border-0 p-0 min-w-max px-4 lg:px-6">
            <TabsTrigger
              value="resources"
              data-testid="tab-resources"
              className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
            >
              <FolderOpen className="h-3.5 w-3.5 shrink-0" />
              Resources
            </TabsTrigger>
            <TabsTrigger
              value="docs"
              data-testid="tab-docs"
              className="relative flex items-center gap-1.5 px-4 py-3 text-sm font-medium rounded-none border-0 bg-transparent shadow-none text-muted-foreground data-[state=active]:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:rounded-full after:bg-primary after:scale-x-0 data-[state=active]:after:scale-x-100 after:transition-transform"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              Documentation
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="resources" className="flex-1 m-0">
          <PartnerResources />
        </TabsContent>
        <TabsContent value="docs" className="flex-1 m-0">
          <PartnerDocs />
        </TabsContent>
      </Tabs>
    </div>
  );
}
