import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Share2, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export default function ShareModal({ file, open, onClose }) {
  const [email, setEmail] = useState("");
  const [permission, setPermission] = useState("view");
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  const shareMutation = useMutation({
    mutationFn: async (data) => {
      const user = await base44.auth.me();
      
      const share = await base44.entities.FileShare.create({
        file_id: file.id,
        shared_with_email: data.email,
        permission: data.permission,
        shared_by: user.email,
        message: data.message
      });

      await base44.integrations.Core.SendEmail({
        to: data.email,
        subject: `${user.full_name || user.email} shared "${file.name}" with you`,
        body: `
          <h2>A file has been shared with you</h2>
          <p><strong>${user.full_name || user.email}</strong> has shared the file <strong>"${file.name}"</strong> with you.</p>
          <p><strong>Permission:</strong> ${data.permission === 'view' ? 'View only' : 'Can edit'}</p>
          ${data.message ? `<p><strong>Message:</strong> ${data.message}</p>` : ''}
          <p>Log in to CloudVault to access this file.</p>
        `
      });

      return share;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['file-shares'] });
      setEmail("");
      setMessage("");
      onClose();
    }
  });

  const handleShare = () => {
    if (!email) return;
    shareMutation.mutate({ email, permission, message });
  };

  if (!file) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5 text-blue-500" />
            Share "{file.name}"
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="permission">Permission</Label>
            <Select value={permission} onValueChange={setPermission}>
              <SelectTrigger id="permission">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="view">View only</SelectItem>
                <SelectItem value="edit">Can edit</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Message (optional)</Label>
            <Textarea
              id="message"
              placeholder="Add a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleShare}
            disabled={!email || shareMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {shareMutation.isPending ? 'Sharing...' : 'Share'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}