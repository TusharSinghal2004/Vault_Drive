import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../widgets/file_card.dart';
import '../widgets/folder_card.dart';
import '../widgets/storage_stats.dart';
import '../widgets/app_layout.dart';
import '../controllers/dashboard_controller.dart';

class DashboardScreen extends GetView<DashboardController> {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return AppLayout(
      child: Stack(
        children: [
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                TextField(
                  decoration: InputDecoration(
                    hintText: 'Search files and folders...',
                    prefixIcon: const Icon(Icons.search),
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(10),
                    ),
                    filled: true,
                    fillColor: Colors.grey[100],
                  ),
                  onChanged: (value) => controller.searchQuery.value = value,
                ),
                const SizedBox(height: 16),
                Row(
                  mainAxisAlignment: MainAxisAlignment.end,
                  children: [
                    Obx(() => IconButton(
                          icon: Icon(controller.isGridView.value
                              ? Icons.list
                              : Icons.grid_view),
                          onPressed: controller.toggleViewMode,
                        )),
                    IconButton(
                      icon: const Icon(Icons.upload),
                      onPressed: controller.uploadFile,
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Obx(() {
                  if (controller.breadcrumb.isEmpty) {
                    return const SizedBox.shrink();
                  }
                  return SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        TextButton.icon(
                          icon: const Icon(Icons.home),
                          label: const Text('My Drive'),
                          onPressed: controller.goToRoot,
                        ),
                        ...List.generate(
                          controller.breadcrumb.length,
                          (index) {
                            final item = controller.breadcrumb[index];
                            return Row(
                              children: [
                                const Icon(Icons.chevron_right),
                                TextButton(
                                  onPressed: () =>
                                      controller.goToFolder(item['id']!, index),
                                  child: Text(item['name']!),
                                ),
                              ],
                            );
                          },
                        ),
                      ],
                    ),
                  );
                }),
                const SizedBox(height: 16),
                Expanded(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        flex: 3,
                        child: Obx(() {
                          if (controller.folders.isEmpty &&
                              controller.files.isEmpty) {
                            return const Center(
                                child: Text('No files or folders'));
                          }
                          return GridView.builder(
                            gridDelegate:
                                SliverGridDelegateWithFixedCrossAxisCount(
                              crossAxisCount:
                                  controller.isGridView.value ? 3 : 1,
                              childAspectRatio:
                                  controller.isGridView.value ? 1 : 4,
                              crossAxisSpacing: 16,
                              mainAxisSpacing: 16,
                            ),
                            itemCount: controller.folders.length +
                                controller.files.length,
                            itemBuilder: (context, index) {
                              if (index < controller.folders.length) {
                                final folder = controller.folders[index];
                                return FolderCard(
                                  folder: folder,
                                  onTap: () =>
                                      controller.setCurrentFolder(folder),
                                );
                              } else {
                                final fileIndex =
                                    index - controller.folders.length;
                                final file = controller.files[fileIndex];
                                return FileCard(
                                  file: file,
                                  onTap: () {
                                    // TODO: Implement file opening
                                  },
                                );
                              }
                            },
                          );
                        }),
                      ),
                      if (MediaQuery.of(context).size.width > 1200)
                        SizedBox(
                          width: 300,
                          child: Padding(
                            padding: const EdgeInsets.only(left: 16),
                            child: Obx(
                                () => StorageStats(files: controller.files)),
                          ),
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          Obx(() {
            if (!controller.isLoading.value) return const SizedBox.shrink();
            return Container(
              color: Colors.black.withOpacity(0.3),
              child: const Center(
                child: CircularProgressIndicator(),
              ),
            );
          }),
        ],
      ),
    );
  }
}
