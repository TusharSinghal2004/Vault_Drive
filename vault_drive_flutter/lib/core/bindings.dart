import 'package:get/get.dart';
import '../controllers/dashboard_controller.dart';
import '../services/file_service.dart';
import '../services/folder_service.dart';

class InitialBindings extends Bindings {
  @override
  void dependencies() {
    // Services
    Get.put(FileService());
    Get.put(FolderService());

    // Controllers
    Get.put(DashboardController());
  }
}
