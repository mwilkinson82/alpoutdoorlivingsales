import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

const formSchema = z.object({
  full_name: z.string().min(2, "Name must be at least 2 characters"),
  company_name: z.string().min(2, "Company name must be at least 2 characters"),
  annual_revenue: z.string().min(1, "Please select your annual revenue"),
  biggest_challenge: z.string().min(10, "Please describe your biggest challenge (at least 10 characters)"),
  already_tried: z.string().min(10, "Please describe what you've already tried (at least 10 characters)"),
  service_applying_for: z.string().min(1, "Please select a service"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(7, "Please enter a valid phone number"),
});

type FormValues = z.infer<typeof formSchema>;

interface AdvisoryApplicationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AdvisoryApplicationModal({ open, onOpenChange }: AdvisoryApplicationModalProps) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "",
      company_name: "",
      annual_revenue: "",
      biggest_challenge: "",
      already_tried: "",
      service_applying_for: "",
      email: "",
      phone: "",
    },
  });

  async function onSubmit(values: FormValues) {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from("advisory_applications" as any)
        .insert(values as any);

      if (error) throw error;

      // Send email notification (fire-and-forget)
      supabase.functions.invoke("send-advisory-notification", {
        body: values,
      }).catch((err) => console.error("Notification error:", err));

      setIsSubmitted(true);
      form.reset();
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: "Please try again or contact us directly.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleOpenChange(value: boolean) {
    if (!value) {
      setTimeout(() => {
        setIsSubmitted(false);
        form.reset();
      }, 300);
    }
    onOpenChange(value);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {isSubmitted ? (
          <div className="flex flex-col items-center justify-center gap-4 py-10 text-center">
            <CheckCircle className="h-12 w-12 text-primary" />
            <DialogTitle className="text-xl font-bold">Application Received</DialogTitle>
            <DialogDescription className="max-w-sm text-muted-foreground">
              Thank you for your interest! We'll review your application and get back to you within 24-48 hours.
            </DialogDescription>
            <Button onClick={() => handleOpenChange(false)} className="mt-2">
              Close
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Apply for 1-on-1 Advisory</DialogTitle>
              <DialogDescription>
                Fill out the form below and we'll reach out to discuss how we can help.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="company_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Acme Inc." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="annual_revenue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Annual Revenue</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select revenue range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="under-100k">Under $100K</SelectItem>
                          <SelectItem value="100k-500k">$100K – $500K</SelectItem>
                          <SelectItem value="500k-1m">$500K – $1M</SelectItem>
                          <SelectItem value="1m-5m">$1M – $5M</SelectItem>
                          <SelectItem value="5m-plus">$5M+</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="biggest_challenge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What's Your Biggest Challenge?</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe the main challenge you're facing..."
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="already_tried"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>What Have You Already Tried?</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="What solutions or approaches have you attempted so far?"
                          className="min-h-[80px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="service_applying_for"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service You're Applying For</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a service" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="strategy-session">Strategy Session</SelectItem>
                          <SelectItem value="private-advisory">Private Advisory</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="you@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="(555) 123-4567" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </Button>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
