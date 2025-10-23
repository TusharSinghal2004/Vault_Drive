import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HardDrive, FileText, Image, Video, Archive } from "lucide-react";

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export default function StorageStats({ files }) {
  const categories = {
    images: { icon: Image, color: 'text-green-600', bgColor: 'bg-green-100', size: 0, count: 0 },
    videos: { icon: Video, color: 'text-purple-600', bgColor: 'bg-purple-100', size: 0, count: 0 },
    documents: { icon: FileText, color: 'text-red-600', bgColor: 'bg-red-100', size: 0, count: 0 },
    others: { icon: Archive, color: 'text-blue-600', bgColor: 'bg-blue-100', size: 0, count: 0 },
  };

  files.forEach(file => {
    if (file.file_type?.startsWith('image/')) {
      categories.images.size += file.file_size;
      categories.images.count++;
    } else if (file.file_type?.startsWith('video/')) {
      categories.videos.size += file.file_size;
      categories.videos.count++;
    } else if (file.file_type?.includes('pdf') || file.file_type?.includes('document')) {
      categories.documents.size += file.file_size;
      categories.documents.count++;
    } else {
      categories.others.size += file.file_size;
      categories.others.count++;
    }
  });

  const totalSize = files.reduce((sum, file) => sum + file.file_size, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <HardDrive className="w-5 h-5 text-blue-500" />
          Storage Breakdown
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(categories).map(([key, data]) => {
          const Icon = data.icon;
          const percentage = totalSize > 0 ? (data.size / totalSize) * 100 : 0;
          
          return (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-lg ${data.bgColor} flex items-center justify-center`}>
                    <Icon className={`w-4 h-4 ${data.color}`} />
                  </div>
                  <span className="font-medium capitalize">{key}</span>
                  <span className="text-gray-500">({data.count})</span>
                </div>
                <span className="font-semibold">{formatFileSize(data.size)}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${data.bgColor}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}