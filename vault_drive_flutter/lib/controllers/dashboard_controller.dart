import 'package:flutter/material.dart';
import 'package:get/get.dart';
import '../models/file_model.dart';
import '../models/folder_model.dart';
import '../services/file_service.dart';
import '../services/folder_service.dart';

class DashboardController extends GetxController {
  final _fileService = Get.find<FileService>();
  final _folderService = Get.find<FolderService>();

  final currentFolderId = RxnString();
  final searchQuery = ''.obs;
  final isGridView = true.obs;
  final folders = <FolderModel>[].obs;
  final files = <FileModel>[].obs;
  final breadcrumb = <Map<String, String>>[].obs;
  final isLoading = false.obs;

  @override
  void onInit() {
    super.onInit();
    loadFoldersAndFiles();
  }

  Future<void> loadFoldersAndFiles() async {
    isLoading.value = true;
    try {
      final foldersList =
          await _folderService.getFolders(parentId: currentFolderId.value);
      folders.value = foldersList;

      final filesList =
          await _fileService.getFiles(folderId: currentFolderId.value);
      files.value = filesList;
    } catch (e) {
      Get.snackbar(
        'Error',
        'Failed to load content: ${e.toString()}',
        backgroundColor: Colors.red.shade100,
        colorText: Colors.red.shade900,
        snackPosition: SnackPosition.BOTTOM,
      );
    } finally {
      isLoading.value = false;
    }
  }

  void goToRoot() {
    currentFolderId.value = null;
    breadcrumb.clear();
    loadFoldersAndFiles();
  }

  void goToFolder(String folderId, int index) {
    currentFolderId.value = folderId;
    if (index < breadcrumb.length - 1) {
      breadcrumb.removeRange(index + 1, breadcrumb.length);
    }
    loadFoldersAndFiles();
  }

  void setCurrentFolder(FolderModel folder) {
    currentFolderId.value = folder.id;
    breadcrumb.add({
      'id': folder.id,
      'name': folder.name,
    });
    loadFoldersAndFiles();
  }

  void toggleViewMode() {
    isGridView.value = !isGridView.value;
  }

  void uploadFile() {
    Get.toNamed('/upload');
  }
}
