import React from "react";
import { FileText, Image, Video, Music, Archive, File, MoreVertical, Star, Share2, Trash2, Download } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const getFileIcon = (fileType) => {
  if (fileType?.startsWith('image/')) return Image;
  if (fileType?.startsWith('video/')) return Video;
  if (fileType?.startsWith('audio/')) return Music;
  if (fileType?.includes('pdf')) return FileText;
  if (fileType?.includes('zip') || fileType?.includes('rar')) return Archive;
  return File;
};

const getFileColor = (fileType) => {
  if (fileType?.startsWith('image/')) return 'text-green-600 bg-green-100';
  if (fileType?.startsWith('video/')) return 'text-purple-600 bg-purple-100';
  if (fileType?.startsWith('audio/')) return 'text-pink-600 bg-pink-100';
  if (fileType?.includes('pdf')) return 'text-red-600 bg-red-100';
  if (fileType?.includes('zip') || fileType?.includes('rar')) return 'text-orange-600 bg-orange-100';
  return 'text-blue-600 bg-blue-100';
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export default function FileCard({ file, onToggleFavorite, onDelete, onShare, onDownload, onClick }) {
  const FileIcon = getFileIcon(file.file_type);
  const colorClass = getFileColor(file.file_type);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="group relative"
    >
      <div
        onClick={onClick}
        className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200 cursor-pointer bg-white hover:border-blue-300"
      >
        <div className="flex items-start justify-between mb-3">
          <div className={`w-12 h-12 rounded-lg ${colorClass} flex items-center justify-center`}>
            <FileIcon className="w-6 h-6" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-100 rounded transition-all">
                <MoreVertical className="w-4 h-4 text-gray-600" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDownload(); }}>
                <Download className="w-4 h-4 mr-2" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onShare(); }}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}>
                <Star className="w-4 h-4 mr-2" />
                {file.is_favorite ? 'Remove from starred' : 'Add to starred'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDelete(); }} className="text-red-600">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-900 truncate text-sm">{file.name}</h3>
            {file.is_favorite && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>{formatFileSize(file.file_size)}</span>
            <span>•</span>
            <span>{format(new Date(file.created_date), 'MMM d, yyyy')}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}