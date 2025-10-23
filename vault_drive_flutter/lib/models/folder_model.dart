class FolderModel {
  final String id;
  final String name;
  final String? parentFolderId;
  final String color;
  final bool isFavorite;
  final DateTime createdDate;
  final DateTime updatedDate;

  FolderModel({
    required this.id,
    required this.name,
    this.parentFolderId,
    this.color = 'blue',
    this.isFavorite = false,
    required this.createdDate,
    required this.updatedDate,
  });

  factory FolderModel.fromJson(Map<String, dynamic> json) {
    return FolderModel(
      id: json['id'],
      name: json['name'],
      parentFolderId: json['parent_folder_id'],
      color: json['color'] ?? 'blue',
      isFavorite: json['is_favorite'] ?? false,
      createdDate: DateTime.parse(json['created_date']),
      updatedDate: DateTime.parse(json['updated_date']),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'parent_folder_id': parentFolderId,
      'color': color,
      'is_favorite': isFavorite,
      'created_date': createdDate.toIso8601String(),
      'updated_date': updatedDate.toIso8601String(),
    };
  }
}
