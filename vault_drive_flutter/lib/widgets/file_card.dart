import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/file_model.dart';
import '../utils/file_utils.dart';

class FileCard extends StatelessWidget {
  final FileModel file;
  final VoidCallback? onTap;

  const FileCard({
    super.key,
    required this.file,
    this.onTap,
  });

  IconData _getFileIcon() {
    if (file.fileType.startsWith('image/')) {
      return Icons.image;
    } else if (file.fileType.startsWith('video/')) {
      return Icons.video_file;
    } else if (file.fileType.startsWith('audio/')) {
      return Icons.audio_file;
    } else if (file.fileType.contains('pdf')) {
      return Icons.picture_as_pdf;
    } else if (file.fileType.contains('zip') || file.fileType.contains('rar')) {
      return Icons.folder_zip;
    }
    return Icons.insert_drive_file;
  }

  Color _getFileColor() {
    if (file.fileType.startsWith('image/')) {
      return Colors.green;
    } else if (file.fileType.startsWith('video/')) {
      return Colors.purple;
    } else if (file.fileType.startsWith('audio/')) {
      return Colors.pink;
    } else if (file.fileType.contains('pdf')) {
      return Colors.red;
    } else if (file.fileType.contains('zip') || file.fileType.contains('rar')) {
      return Colors.orange;
    }
    return Colors.blue;
  }

  String _formatFileSize() {
    return FileUtils.formatFileSize(file.fileSize);
  }

  @override
  Widget build(BuildContext context) {
    final color = _getFileColor();
    final icon = _getFileIcon();

    return Card(
      elevation: 0,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: Colors.grey.shade200),
      ),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(12),
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: color.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Icon(icon, color: color, size: 24),
                  ),
                  const Spacer(),
                  PopupMenuButton<String>(
                    itemBuilder: (context) => [
                      const PopupMenuItem(
                        value: 'download',
                        child: Row(
                          children: [
                            Icon(Icons.download),
                            SizedBox(width: 8),
                            Text('Download'),
                          ],
                        ),
                      ),
                      const PopupMenuItem(
                        value: 'share',
                        child: Row(
                          children: [
                            Icon(Icons.share),
                            SizedBox(width: 8),
                            Text('Share'),
                          ],
                        ),
                      ),
                      const PopupMenuItem(
                        value: 'star',
                        child: Row(
                          children: [
                            Icon(Icons.star_outline),
                            SizedBox(width: 8),
                            Text('Add to starred'),
                          ],
                        ),
                      ),
                      const PopupMenuItem(
                        value: 'delete',
                        child: Row(
                          children: [
                            Icon(Icons.delete_outline, color: Colors.red),
                            SizedBox(width: 8),
                            Text('Delete', style: TextStyle(color: Colors.red)),
                          ],
                        ),
                      ),
                    ],
                    onSelected: (value) {
                      // Handle menu item selection
                    },
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Text(
                file.name,
                style: const TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                ),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
              const SizedBox(height: 4),
              Row(
                children: [
                  Text(
                    _formatFileSize(),
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.grey[600],
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    '•',
                    style: TextStyle(color: Colors.grey[600]),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    DateFormat('MMM d, yyyy').format(file.createdDate),
                    style: TextStyle(
                      fontSize: 12,
                      color: Colors.grey[600],
                    ),
                  ),
                  if (file.isFavorite) ...[
                    const Spacer(),
                    Icon(
                      Icons.star,
                      size: 16,
                      color: Colors.amber[400],
                    ),
                  ],
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
