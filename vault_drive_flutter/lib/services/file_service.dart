import 'package:get/get.dart';
import 'package:dio/dio.dart' as dio;
import '../models/file_model.dart';
import 'api_client.dart';

class FileService extends GetxService {
  final ApiClient _apiClient = Get.find<ApiClient>();

  Future<List<FileModel>> getFiles({String? folderId}) async {
    final response = await _apiClient.get(
      '/files',
      queryParameters: {
        if (folderId != null) 'folder_id': folderId,
      },
    );
    return (response.data as List)
        .map((json) => FileModel.fromJson(json))
        .toList();
  }

  Future<List<FileModel>> getStarredFiles() async {
    final response = await _apiClient.get('/files/starred');
    return (response.data as List)
        .map((json) => FileModel.fromJson(json))
        .toList();
  }

  Future<List<FileModel>> getRecentFiles() async {
    final response = await _apiClient.get('/files/recent');
    return (response.data as List)
        .map((json) => FileModel.fromJson(json))
        .toList();
  }

  Future<FileModel> getFile(String id) async {
    final response = await _apiClient.get('/files/$id');
    return FileModel.fromJson(response.data);
  }

  Future<FileModel> uploadFile(String filePath, {String? folderId}) async {
    final formData = dio.FormData.fromMap({
      'file': await dio.MultipartFile.fromFile(filePath),
      if (folderId != null) 'folder_id': folderId,
    });
    final response = await _apiClient.post('/files/upload', data: formData);
    return FileModel.fromJson(response.data);
  }

  Future<void> toggleFavorite(String id) async {
    await _apiClient.put('/files/$id/favorite');
  }

  Future<List<FileModel>> getAllFiles() async {
    final response = await _apiClient.get('/files/all');
    return (response.data as List)
        .map((json) => FileModel.fromJson(json))
        .toList();
  }

  Future<void> moveFile(String id, String destinationFolderId) async {
    await _apiClient.put('/files/$id/move', data: {
      'destination_folder_id': destinationFolderId,
    });
  }

  Future<void> deleteFile(String id) async {
    await _apiClient.delete('/files/$id');
  }

  Future<String> getDownloadUrl(String id) async {
    final response = await _apiClient.get('/files/$id/download');
    return response.data['url'];
  }
}
