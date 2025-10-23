import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, FolderPlus, Grid3x3, List, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import FolderCard from "../components/dashboard/FolderCard";
import FileCard from "../components/dashboard/FileCard";
import StorageStats from "../components/dashboard/StorageStats";
import BreadcrumbNav from "../Components/shared/BreadcrumbNav";
import ShareModal from "../components/shared/ShareModal";

export default function Dashboard() {
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [showNewFolderDialog, setShowNewFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderColor, setNewFolderColor] = useState("blue");
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [shareFile, setShareFile] = useState(null);
  const queryClient = useQueryClient();

  const { data: folders = [], isLoading: foldersLoading } = useQuery({
    queryKey: ['folders', currentFolderId],
    queryFn: () => base44.entities.Folder.filter({ 
      parent_folder_id: currentFolderId 
    }, '-created_date'),
    initialData: [],
  });

  const { data: files = [], isLoading: filesLoading } = useQuery({
    queryKey: ['files', currentFolderId],
    queryFn: () => base44.entities.Folder.filter({ 
      folder_id: currentFolderId 
    }, '-created_date'),
    initialData: [],
  });

  const { data: allFiles = [] } = useQuery({
    queryKey: ['all-files'],
    queryFn: () => base44.entities.File.list(),
    initialData: [],
  });

  const { data: recentFiles = [] } = useQuery({
    queryKey: ['recent-files'],
    queryFn: () => base44.entities.File.list('-updated_date', 5),
    initialData: [],
  });

  const createFolderMutation = useMutation({
    mutationFn: (data) => base44.entities.Folder.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      setShowNewFolderDialog(false);
      setNewFolderName("");
      setNewFolderColor("blue");
    },
  });

  const toggleFavoriteFolderMutation = useMutation({
    mutationFn: ({ id, is_favorite }) => base44.entities.Folder.update(id, { is_favorite: !is_favorite }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  const deleteFolderMutation = useMutation({
    mutationFn: (id) => base44.entities.Folder.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] });
    },
  });

  const toggleFavoriteFileMutation = useMutation({
    mutationFn: ({ id, is_favorite }) => base44.entities.File.update(id, { is_favorite: !is_favorite }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
    },
  });

  const deleteFileMutation = useMutation({
    mutationFn: (id) => base44.entities.File.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
      queryClient.invalidateQueries({ queryKey: ['all-files'] });
    },
  });

  const handleFolderClick = async (folder) => {
    setCurrentFolderId(folder.id);
    setBreadcrumb([...breadcrumb, { id: folder.id, name: folder.name }]);
  };

  const handleBreadcrumbNav = (folderId) => {
    if (folderId === null) {
      setCurrentFolderId(null);
      setBreadcrumb([]);
    } else {
      const index = breadcrumb.findIndex(item => item.id === folderId);
      setCurrentFolderId(folderId);
      setBreadcrumb(breadcrumb.slice(0, index + 1));
    }
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    createFolderMutation.mutate({
      name: newFolderName,
      parent_folder_id: currentFolderId,
      color: newFolderColor
    });
  };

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
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Drive</h1>
            <p className="text-gray-500 mt-1">Organize and manage your files</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowNewFolderDialog(true)}
              className="gap-2"
            >
              <FolderPlus className="w-4 h-4" />
              New Folder
            </Button>
            <Button
              onClick={() => window.location.href = '/Upload'}
              className="bg-blue-600 hover:bg-blue-700 gap-2"
            >
              <Plus className="w-4 h-4" />
              Upload Files
            </Button>
          </div>
        </div>

        {/* Search and View Controls */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-lg border border-gray-200">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search files and folders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid3x3 className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <List className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Breadcrumb */}
        {breadcrumb.length > 0 && (
          <BreadcrumbNav items={breadcrumb} onNavigate={handleBreadcrumbNav} />
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-6">
            {/* Recent Files */}
            {currentFolderId === null && recentFiles.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gray-500" />
                  Recent Files
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recentFiles.slice(0, 3).map(file => (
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

            {/* Folders */}
            {filteredFolders.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">Folders</h2>
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-2'}>
                  {filteredFolders.map(folder => (
                    <FolderCard
                      key={folder.id}
                      folder={folder}
                      onClick={() => handleFolderClick(folder)}
                      onToggleFavorite={() => toggleFavoriteFolderMutation.mutate({ id: folder.id, is_favorite: folder.is_favorite })}
                      onDelete={() => deleteFolderMutation.mutate(folder.id)}
                      onRename={() => {}}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Files */}
            {filteredFiles.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">Files</h2>
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-2'}>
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

            {/* Loading State */}
            {(foldersLoading || filesLoading) && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array(6).fill(0).map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-lg" />
                ))}
              </div>
            )}

            {/* Empty State */}
            {!foldersLoading && !filesLoading && filteredFolders.length === 0 && filteredFiles.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FolderPlus className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No files or folders</h3>
                <p className="text-gray-500 mb-4">Start by creating a folder or uploading files</p>
                <Button
                  onClick={() => window.location.href = '/Upload'}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Upload Files
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <StorageStats files={allFiles} />
          </div>
        </div>
      </div>

      {/* New Folder Dialog */}
      <Dialog open={showNewFolderDialog} onOpenChange={setShowNewFolderDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="folder-name">Folder Name</Label>
              <Input
                id="folder-name"
                placeholder="Enter folder name..."
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="folder-color">Color</Label>
              <Select value={newFolderColor} onValueChange={setNewFolderColor}>
                <SelectTrigger id="folder-color">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="blue">Blue</SelectItem>
                  <SelectItem value="red">Red</SelectItem>
                  <SelectItem value="green">Green</SelectItem>
                  <SelectItem value="yellow">Yellow</SelectItem>
                  <SelectItem value="purple">Purple</SelectItem>
                  <SelectItem value="orange">Orange</SelectItem>
                  <SelectItem value="gray">Gray</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNewFolderDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateFolder}
              disabled={!newFolderName.trim() || createFolderMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {createFolderMutation.isPending ? 'Creating...' : 'Create Folder'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Share Modal */}
      <ShareModal
        file={shareFile}
        open={!!shareFile}
        onClose={() => setShareFile(null)}
      />
    </div>
  );
}