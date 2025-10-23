import 'package:flutter/material.dart';
import 'package:percent_indicator/linear_percent_indicator.dart';
import '../models/file_model.dart';
import 'dart:math';

class StorageStats extends StatelessWidget {
  final List<FileModel> files;

  const StorageStats({
    super.key,
    required this.files,
  });

  Map<String, StorageCategory> _calculateStorageCategories() {
    final categories = {
      'images': StorageCategory(
        icon: Icons.image_outlined,
        title: 'Images',
        color: Colors.green[600]!,
        size: 0,
        count: 0,
      ),
      'videos': StorageCategory(
        icon: Icons.videocam_outlined,
        title: 'Videos',
        color: Colors.purple[600]!,
        size: 0,
        count: 0,
      ),
      'documents': StorageCategory(
        icon: Icons.description_outlined,
        title: 'Documents',
        color: Colors.red[600]!,
        size: 0,
        count: 0,
      ),
      'others': StorageCategory(
        icon: Icons.folder_zip_outlined,
        title: 'Others',
        color: Colors.blue[600]!,
        size: 0,
        count: 0,
      ),
    };

    for (final file in files) {
      if (file.fileType.startsWith('image/')) {
        categories['images']!.size += file.fileSize;
        categories['images']!.count++;
      } else if (file.fileType.startsWith('video/')) {
        categories['videos']!.size += file.fileSize;
        categories['videos']!.count++;
      } else if (file.fileType.contains('pdf') ||
          file.fileType.contains('document') ||
          file.fileType.contains('text/')) {
        categories['documents']!.size += file.fileSize;
        categories['documents']!.count++;
      } else {
        categories['others']!.size += file.fileSize;
        categories['others']!.count++;
      }
    }

    return categories;
  }

  String _formatSize(int bytes) {
    if (bytes <= 0) return '0 B';
    const suffixes = ['B', 'KB', 'MB', 'GB', 'TB'];
    var i = (log(bytes) / log(1024)).floor();
    return '${(bytes / pow(1024, i)).toStringAsFixed(1)} ${suffixes[i]}';
  }

  @override
  Widget build(BuildContext context) {
    final categories = _calculateStorageCategories();
    final totalSize = files.fold<int>(0, (sum, file) => sum + file.fileSize);
    final totalSizeGB = totalSize / pow(1024, 3);
    final storageLimit = 15 * pow(1024, 3); // 15 GB

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(Icons.storage_rounded, color: const Color(0xFF4285F4)),
                const SizedBox(width: 8),
                const Text(
                  'Storage Breakdown',
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),

            // Storage Categories
            ...categories.values
                .map((category) => Padding(
                      padding: const EdgeInsets.only(bottom: 16),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Container(
                                padding: const EdgeInsets.all(8),
                                decoration: BoxDecoration(
                                  color: category.color.withOpacity(0.1),
                                  borderRadius: BorderRadius.circular(8),
                                ),
                                child: Icon(
                                  category.icon,
                                  size: 20,
                                  color: category.color,
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.spaceBetween,
                                      children: [
                                        Text(
                                          category.title,
                                          style: const TextStyle(
                                            fontWeight: FontWeight.w500,
                                          ),
                                        ),
                                        Text(
                                          _formatSize(category.size),
                                          style: TextStyle(
                                            color: Colors.grey[600],
                                            fontSize: 13,
                                          ),
                                        ),
                                      ],
                                    ),
                                    const SizedBox(height: 8),
                                    LinearPercentIndicator(
                                      padding: EdgeInsets.zero,
                                      lineHeight: 4,
                                      percent: totalSize > 0
                                          ? category.size / totalSize
                                          : 0,
                                      backgroundColor: Colors.grey[100],
                                      progressColor: category.color,
                                      barRadius: const Radius.circular(2),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      '${category.count} files',
                                      style: TextStyle(
                                        color: Colors.grey[600],
                                        fontSize: 12,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ))
                .toList(),

            const Divider(),
            const SizedBox(height: 16),

            // Total Storage
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Total Storage',
                  style: TextStyle(
                    fontWeight: FontWeight.w500,
                  ),
                ),
                Text(
                  '${totalSizeGB.toStringAsFixed(1)} GB / 15 GB',
                  style: TextStyle(
                    color: Colors.grey[600],
                    fontSize: 13,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            LinearPercentIndicator(
              padding: EdgeInsets.zero,
              lineHeight: 8,
              percent: min(totalSize / storageLimit, 1),
              backgroundColor: Colors.grey[100],
              progressColor: const Color(0xFF4285F4),
              barRadius: const Radius.circular(4),
              animation: true,
            ),
          ],
        ),
      ),
    );
  }
}

class StorageCategory {
  final IconData icon;
  final String title;
  final Color color;
  int size;
  int count;

  StorageCategory({
    required this.icon,
    required this.title,
    required this.color,
    this.size = 0,
    this.count = 0,
  });
}

class _StorageTypeItem extends StatelessWidget {
  final IconData icon;
  final String title;
  final Color color;
  final String size;
  final double percentage;
  final int count;

  const _StorageTypeItem({
    required this.icon,
    required this.title,
    required this.color,
    required this.size,
    required this.percentage,
    required this.count,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: color.withOpacity(0.1),
                borderRadius: BorderRadius.circular(8),
              ),
              child: Icon(icon, color: color, size: 20),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        title,
                        style: const TextStyle(
                          fontWeight: FontWeight.w500,
                        ),
                      ),
                      Text(
                        size,
                        style: TextStyle(
                          color: Colors.grey[600],
                          fontSize: 13,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  LinearPercentIndicator(
                    padding: EdgeInsets.zero,
                    lineHeight: 4,
                    percent: percentage,
                    backgroundColor: Colors.grey[100],
                    progressColor: color,
                    barRadius: const Radius.circular(2),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '$count files',
                    style: TextStyle(
                      color: Colors.grey[600],
                      fontSize: 12,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ],
    );
  }
}
