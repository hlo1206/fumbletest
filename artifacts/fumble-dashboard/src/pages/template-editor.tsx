import { useParams, useLocation } from "wouter";
import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { useCreateTemplate, useUpdateTemplate, useGetTemplate, getGetTemplateQueryKey, getListTemplatesQueryKey } from "@workspace/api-client-react";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { MessageTemplateInput, MessageTemplateInputType } from "@workspace/api-client-react/src/generated/api.schemas";

export default function TemplateEditor() {
  const params = useParams();
  const guildId = params.guildId as string;
  const templateId = params.templateId;
  const isNew = !templateId || templateId === "new";
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: existingTemplate, isLoading } = useGetTemplate(guildId, templateId as string, {
    query: { enabled: !isNew, queryKey: getGetTemplateQueryKey(guildId, templateId as string) }
  });

  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();

  const form = useForm<MessageTemplateInput>({
    defaultValues: {
      name: "",
      type: "simple",
      content: "",
      embed: { title: "", description: "", color: "#ec4899", footer: "" }
    }
  });

  useEffect(() => {
    if (existingTemplate && !isNew) {
      form.reset({
        name: existingTemplate.name,
        type: existingTemplate.type as MessageTemplateInputType,
        content: existingTemplate.content || "",
        embed: existingTemplate.embed || { title: "", description: "", color: "#ec4899", footer: "" }
      });
    }
  }, [existingTemplate, isNew, form]);

  const onSubmit = (data: MessageTemplateInput) => {
    if (isNew) {
      createTemplate.mutate({ guildId, data }, {
        onSuccess: () => {
          toast({ title: "Template created successfully" });
          queryClient.invalidateQueries({ queryKey: getListTemplatesQueryKey(guildId) });
          setLocation(`/servers/${guildId}/templates`);
        },
        onError: () => toast({ title: "Failed to create template", variant: "destructive" })
      });
    } else {
      updateTemplate.mutate({ guildId, templateId: templateId as string, data }, {
        onSuccess: () => {
          toast({ title: "Template updated successfully" });
          queryClient.invalidateQueries({ queryKey: getListTemplatesQueryKey(guildId) });
          setLocation(`/servers/${guildId}/templates`);
        },
        onError: () => toast({ title: "Failed to update template", variant: "destructive" })
      });
    }
  };

  if (!isNew && isLoading) return <Layout guildId={guildId}><div className="animate-pulse glass h-96 rounded-2xl"></div></Layout>;

  const type = form.watch("type");

  return (
    <Layout guildId={guildId}>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold mb-8">{isNew ? "Create Template" : "Edit Template"}</h1>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="glass p-6 rounded-2xl space-y-4 border-border/50">
                <div>
                  <Label>Template Name</Label>
                  <Input {...form.register("name", { required: true })} placeholder="e.g., Rules Message" className="bg-background/50 mt-1" />
                </div>
                
                <div>
                  <Label>Message Type</Label>
                  <div className="flex gap-4 mt-1">
                    <Button type="button" variant={type === "simple" ? "default" : "outline"} onClick={() => form.setValue("type", "simple")} className="flex-1">Simple Message</Button>
                    <Button type="button" variant={type === "embed" ? "default" : "outline"} onClick={() => form.setValue("type", "embed")} className="flex-1">Rich Embed</Button>
                  </div>
                </div>

                {type === "simple" ? (
                  <div>
                    <Label>Content</Label>
                    <Textarea {...form.register("content")} placeholder="Type your message here..." className="bg-background/50 mt-1 min-h-[200px]" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label>Embed Title</Label>
                      <Input {...form.register("embed.title")} placeholder="Welcome to the server!" className="bg-background/50 mt-1" />
                    </div>
                    <div>
                      <Label>Embed Description</Label>
                      <Textarea {...form.register("embed.description")} placeholder="We're glad you're here..." className="bg-background/50 mt-1 min-h-[100px]" />
                    </div>
                    <div>
                      <Label>Embed Color (Hex)</Label>
                      <Input {...form.register("embed.color")} type="color" className="bg-background/50 mt-1 h-12 w-full cursor-pointer p-1" />
                    </div>
                    <div>
                      <Label>Footer Text</Label>
                      <Input {...form.register("embed.footer")} placeholder="Footer text" className="bg-background/50 mt-1" />
                    </div>
                  </div>
                )}
              </div>
              
              <Button type="submit" className="w-full glow-pink" disabled={createTemplate.isPending || updateTemplate.isPending}>
                {isNew ? "Create Template" : "Save Changes"}
              </Button>
            </div>

            <div className="glass p-6 rounded-2xl border-border/50 sticky top-24 h-fit">
              <h3 className="font-semibold mb-4 text-primary">Live Preview</h3>
              <div className="bg-[#313338] p-4 rounded-md font-sans text-[#dbdee1] flex gap-4">
                <div className="w-10 h-10 rounded-full bg-[#5865F2] shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-medium text-white">Fumble</span>
                    <span className="text-xs bg-[#5865F2] text-white px-1.5 py-0.5 rounded uppercase font-semibold">Bot</span>
                  </div>
                  
                  {type === "simple" ? (
                    <div className="whitespace-pre-wrap">{form.watch("content") || "Your message here..."}</div>
                  ) : (
                    <div className="border-l-4 rounded bg-[#2B2D31] p-3 mt-2" style={{ borderLeftColor: form.watch("embed.color") || "#ec4899" }}>
                      {form.watch("embed.title") && <div className="font-bold text-white mb-2">{form.watch("embed.title")}</div>}
                      <div className="whitespace-pre-wrap text-sm">{form.watch("embed.description") || "Embed description..."}</div>
                      {form.watch("embed.footer") && <div className="text-xs mt-3 opacity-70">{form.watch("embed.footer")}</div>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </form>
      </motion.div>
    </Layout>
  );
}
