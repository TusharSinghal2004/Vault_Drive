import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Share2, Eye, Edit, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import FileCard from "../components/dashboard/FileCard";
import { format } from "date-fns";

export default function SharedWithMe() {
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: shares = [], isLoading } = useQuery({
    queryKey: ['my-shares', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.FileShare.filter({
        shared_with_email: user.email
      }, '-created_date');
    },
    enabled: !!user,
    initialData: [],
  });

  const { data: files = [] } = useQuery({
    queryKey: ['shared-files', shares],
    queryFn: async () => {
      if (shares.length === 0) return [];
      const fileIds = [...new Set(shares.map(s => s.file_id))];
      const filePromises = fileIds.map(id => 
        base44.entities.File.list().then(files => files.find(f => f.id === id))
      );
      return (await Promise.all(filePromises)).filter(Boolean);
    },
    enabled: shares.length > 0,
    initialData: [],
  });

  const handleDownloadFile = async (file) => {
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
      file_uri: file.file_uri
    });
    window.open(signed_url, '_blank');
  };

  const getShareInfo = (fileId) => {
    return shares.find(s => s.file_id === fileId);
  };

  const filteredFiles = files.filter(file =>
    file?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Share2 className="w-8 h-8 text-blue-600" />
            Shared with me
          </h1>
          <p className="text-gray-500 mt-1">Files and folders shared by others</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search shared files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white"
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
        ) : filteredFiles.length > 0 ? (
          <div className="space-y-6">
            {filteredFiles.map(file => {
              const shareInfo = getShareInfo(file.id);
              return (
                <div key={file.id} className="bg-white rounded-lg border border-gray-200 p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{file.name}</h3>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                        <span>Shared by {shareInfo?.shared_by}</span>
                        <span>•</span>
                        <span>{format(new Date(shareInfo?.created_date), 'MMM d, yyyy')}</span>
                        <Badge variant="outline" className="ml-2">
                          {shareInfo?.permission === 'view' ? (
                            <>
                              <Eye className="w-3 h-3 mr-1" />
                              View only
                            </>
                          ) : (
                            <>
                              <Edit className="w-3 h-3 mr-1" />
                              Can edit
                            </>
                          )}
                        </Badge>
                      </div>
                      {shareInfo?.message && (
                        <p className="text-sm text-gray-600 mt-2 italic">"{shareInfo.message}"</p>
                      )}
                    </div>
                  </div>
                  <FileCard
                    file={file}
                    onToggleFavorite={() => {}}
                    onDelete={() => {}}
                    onShare={() => {}}
                    onDownload={() => handleDownloadFile(file)}
                    onClick={() => handleDownloadFile(file)}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Share2 className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No shared files yet</h3>
            <p className="text-gray-500">Files shared with you will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}