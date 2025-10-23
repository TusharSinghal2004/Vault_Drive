import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Star, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import FileCard from "../components/dashboard/FileCard";
import FolderCard from "../components/dashboard/FolderCard";
import ShareModal from "../components/shared/ShareModal";

export default function Starred() {
  const [searchQuery, setSearchQuery] = useState("");
  const [shareFile, setShareFile] = useState(null);
  const queryClient = useQueryClient();

  const { data: folders = [], isLoading: foldersLoading } = useQuery({
    queryKey: ['starred-folders'],
    queryFn: () => base44.entities.Folder.filter({ is_favorite: true }, '-updated_date'),
    initialData: [],
  });

  const { data: files = [], isLoading: filesLoading } = useQuery({
    queryKey: ['starred-files'],
    queryFn: () => base44.entities.File.filter({ is_favorite: true }, '-updated_date'),
    initialData: [],
  });

  const toggleFavoriteFolderMutation = useMutation({
    mutationFn: ({ id, is_favorite }) => base44.entities.Folder.update(id, { is_favorite: !is_favorite }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['starred-folders'] });
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  const toggleFavoriteFileMutation = useMutation({
    mutationFn: ({ id, is_favorite }) => base44.entities.File.update(id, { is_favorite: !is_favorite }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['starred-files'] });
      queryClient.invalidateQueries({ queryKey: ['files'] });
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: (id) => base44.entities.File.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['starred-files'] });
    },
  });

  const handleDownloadFile = async (file) => {
    const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
      file_uri: file.file_uri
    });
    window.open(signed_url, '_blank');
  };

  const filteredFolders = folders.filter(folder =>
    folder.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Star className="w-8 h-8 text-yellow-500 fill-yellow-500" />
            Starred
          </h1>
          <p className="text-gray-500 mt-1">Your favorite files and folders</p>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search starred items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white"
          />
        </div>

        {(foldersLoading || filesLoading) ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
        ) : (
          <>
            {filteredFolders.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">Folders</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredFolders.map(folder => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      onClick={() => {}}
                      onToggleFavorite={() => toggleFavoriteFolderMutation.mutate({ id: folder.id, is_favorite: folder.is_favorite })}
                      onDelete={() => {}}
                      onRename={() => {}}
                    />
                  ))}
                </div>
              </div>
            )}

            {filteredFiles.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">Files</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredFiles.map(file => (
                    <FileCard
                      key={file.id}
                      file={file}
                      onToggleFavorite={() => toggleFavoriteFileMutation.mutate({ id: file.id, is_favorite: file.is_favorite })}
                      onDelete={() => deleteFileMutation.mutate(file.id)}
                      onShare={() => setShareFile(file)}
                      onDownload={() => handleDownloadFile(file)}
                      onClick={() => handleDownloadFile(file)}
                    />
                  ))}
                </div>
              </div>
            )}

            {filteredFolders.length === 0 && filteredFiles.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No starred items</h3>
                <p className="text-gray-500">Star files and folders to find them easily</p>
              </div>
            )}
          </>
        )}
      </div>

      <ShareModal
        file={shareFile}
        open={!!shareFile}
        onClose={() => setShareFile(null)}
      />
    </div>
  );
}