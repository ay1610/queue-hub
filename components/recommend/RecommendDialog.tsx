import { Dialog, DialogContent, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { benchAction } from "@/components/ui/bench-action";
import primary from "@/components/bench/bench-primary.module.css";
import { useUsers } from "@/lib/hooks/useUsers";
import { Combobox } from "@/components/ui/combobox";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface RecommendDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mediaId: number | undefined;
  mediaType: "movie" | "tv" | undefined;
  mediaTitle: string;
  onSubmit: (toUserId: string, message: string) => void;
}

const recommendSchema = z.object({
  toUserId: z.string().min(1, { message: "Please select a user." }),
  message: z.string().optional(),
});

type RecommendFormValues = z.infer<typeof recommendSchema>;

export function RecommendDialog({
  open,
  onOpenChange,
  mediaTitle,
  onSubmit,
}: RecommendDialogProps) {
  const { data: userData, isLoading, error } = useUsers();
  const form = useForm<RecommendFormValues>({
    resolver: zodResolver(recommendSchema),
    defaultValues: {
      toUserId: "",
      message: "",
    },
  });

  const handleFormSubmit = async (values: RecommendFormValues) => {
    await onSubmit(values.toUserId, values.message ?? "");
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-none border-2 border-bench-frame-line shadow-none">
        <DialogTitle className="text-xl font-extrabold uppercase leading-none tracking-[0.04em] [font-variation-settings:'wdth'_72]">
          Recommend {mediaTitle}
        </DialogTitle>
        <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
          <div>
            <label htmlFor="toUserId" className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-bench-muted [font-variation-settings:'wdth'_72]">
              To
            </label>
            <Controller
              control={form.control}
              name="toUserId"
              render={({ field, fieldState }) => (
                <>
                  <Combobox
                    className="w-full"
                    options={
                      userData?.users.map((user) => ({
                        value: user.id,
                        label: user.name,
                      })) || []
                    }
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={isLoading ? "Loading users..." : "Select a user"}
                    disabled={isLoading}
                  />
                  {fieldState.error && (
                    <div className="text-xs text-bench-error mt-1">{fieldState.error.message}</div>
                  )}
                  {error && <div className="text-xs text-bench-error mt-1">Error loading users</div>}
                </>
              )}
            />
          </div>
          <div>
            <label htmlFor="message" className="mb-1 block text-xs font-bold uppercase tracking-[0.08em] text-bench-muted [font-variation-settings:'wdth'_72]">
              Message
            </label>
            <Controller
              control={form.control}
              name="message"
              render={({ field, fieldState }) => (
                <>
                  <textarea
                    id="message"
                    {...field}
                    className="w-full rounded-none border-2 border-bench-frame bg-bench-ground px-3 py-2"
                    rows={3}
                  />
                  {fieldState.error && (
                    <div className="text-xs text-bench-error mt-1">{fieldState.error.message}</div>
                  )}
                </>
              )}
            />
          </div>
          <div className="flex items-center justify-end gap-3">
            <DialogClose asChild>
              <button type="button" className={benchAction({ size: "text" })}>
                Cancel
              </button>
            </DialogClose>
            <button type="submit" disabled={form.formState.isSubmitting} className={primary.primary}>
              {form.formState.isSubmitting ? "Sending..." : "Send recommendation"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
