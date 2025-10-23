class FileModel {
  final String id;
  final String name;
  final String fileUri;
  final String fileType;
  final int fileSize;
  final String? folderId;
  final bool isFavorite;
  final List<String>? tags;
  final String? description;
  final String? thumbnailUrl;
  final DateTime createdDate;
  final DateTime updatedDate;

  FileModel({
    required this.id,
    required this.name,
    required this.fileUri,
    required this.fileType,
    required this.fileSize,
    this.folderId,
    this.isFavorite = false,
    this.tags,
    this.description,
    this.thumbnailUrl,
    required this.createdDate,
    required this.updatedDate,
  });

  factory FileModel.fromJson(Map<String, dynamic> json) {
    return FileModel(
      id: json['id'],
      name: json['name'],
      fileUri: json['file_uri'],
      fileType: json['file_type'],
      fileSize: json['file_size'],
      folderId: json['folder_id'],
      isFavorite: json['is_favorite'] ?? false,
      tags: List<String>.from(json['tags'] ?? []),
      description: json['description'],
      thumbnailUrl: json['thumbnail_url'],
      createdDate: DateTime.parse(json['created_date']),
      updatedDate: DateTime.parse(json['updated_date']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'file_uri': fileUri,
      'file_type': fileType,
      'file_size': fileSize,
      'folder_id': folderId,
      'is_favorite': isFavorite,
      'tags': tags,
      'description': description,
      'thumbnail_url': thumbnailUrl,
      'created_date': createdDate.toIso8601String(),
      'updated_date': updatedDate.toIso8601String(),
    };
  }
}
