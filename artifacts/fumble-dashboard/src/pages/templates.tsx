import { useParams, Link } from "wouter";
import { useListTemplates, useDeleteTemplate, getListTemplatesQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Edit2, Trash2, LayoutTemplate, Type } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Templates() {
  const params = useParams();
  const guildId = params.guildId as string;
  const { data: templates, isLoading } = useListTemplates(guildId, { query: { enabled: !!guildId, queryKey: getListTemplatesQueryKey(guildId) } });
  const deleteTemplate = useDeleteTemplate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleDelete = (templateId: string) => {
    if (!confirm("Are you sure you want to delete this template?")) return;
    deleteTemplate.mutate({ guildId, templateId }, {
      onSuccess: () => {
        toast({ title: "Template deleted successfully" });
        queryClient.invalidateQueries({ queryKey: getListTemplatesQueryKey(guildId) });
      },
      onError: () => {
        toast({ title: "Failed to delete template", variant: "destructive" });
      }
    });
  };

  return (
    <Layout guildId={guildId}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Message Templates</h1>
            <p className="text-muted-foreground mt-1">Manage reusable messages and embeds.</p>
          </div>
          <Link href={`/servers/${guildId}/templates/new`}>
            <Button className="glow-pink gap-2">
              <Plus className="w-4 h-4" /> Create Template
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="glass animate-pulse h-24" />
            ))}
          </div>
        ) : !templates?.length ? (
          <div className="text-center py-20 glass rounded-2xl border border-dashed border-border">
            <LayoutTemplate className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No templates yet</h3>
            <p className="text-muted-foreground mb-6">Create your first message template to get started.</p>
            <Link href={`/servers/${guildId}/templates/new`}>
              <Button variant="outline" className="glass border-primary/20 text-primary hover:bg-primary/10">
                Create Template
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {templates.map(template => (
              <Card key={template.id} className="glass hover:border-primary/30 transition-colors">
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-primary">
                      {template.type === 'embed' ? <LayoutTemplate className="w-5 h-5" /> : <Type className="w-5 h-5" />}
                    </div>
                    <div>
                      <h3 className="font-bold">{template.name}</h3>
                      <p className="text-sm text-muted-foreground capitalize">{template.type} Message</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link href={`/servers/${guildId}/templates/${template.id}`}>
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => handleDelete(template.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </motion.div>
    </Layout>
  );
}
