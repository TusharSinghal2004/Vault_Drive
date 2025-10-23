import 'package:get/get.dart';
import '../models/folder_model.dart';
import 'api_client.dart';

class FolderService extends GetxService {
  final ApiClient _apiClient = Get.find<ApiClient>();

  Future<List<FolderModel>> getFolders({String? parentId}) async {
    final response = await _apiClient.get(
      '/folders',
      queryParameters: {
        if (parentId != null) 'parent_id': parentId,
      },
    );
    return (response.data as List)
        .map((json) => FolderModel.fromJson(json))
        .toList();
  }

  Future<List<FolderModel>> getStarredFolders() async {
    final response = await _apiClient.get('/folders/starred');
    return (response.data as List)
        .map((json) => FolderModel.fromJson(json))
        .toList();
  }

  Future<FolderModel> getFolder(String id) async {
    final response = await _apiClient.get('/folders/$id');
    return FolderModel.fromJson(response.data);
  }

  Future<FolderModel> createFolder(String name,
      {String? parentId, String color = 'blue'}) async {
    final response = await _apiClient.post('/folders', data: {
      'name': name,
      'parent_id': parentId,
      'color': color,
    });
    return FolderModel.fromJson(response.data);
  }

  Future<FolderModel> updateFolder(String id,
      {String? name, String? color}) async {
    final response = await _apiClient.put('/folders/$id', data: {
      if (name != null) 'name': name,
      if (color != null) 'color': color,
    });
    return FolderModel.fromJson(response.data);
  }

  Future<void> toggleFavorite(String id) async {
    await _apiClient.put('/folders/$id/favorite');
  }

  Future<void> deleteFolder(String id) async {
    await _apiClient.delete('/folders/$id');
  }
}
