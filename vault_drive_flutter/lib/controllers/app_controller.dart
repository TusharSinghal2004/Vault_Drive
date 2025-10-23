import 'package:get/get.dart';

class AppController extends GetxController {
  final _selectedIndex = 0.obs;
  final _usedStorage = 0.0.obs;
  final _totalStorage = (15 * 1024 * 1024 * 1024).toDouble().obs; // 15 GB

  int get selectedIndex => _selectedIndex.value;
  double get usedStorage => _usedStorage.value;
  double get totalStorage => _totalStorage.value;

  void setSelectedIndex(int index) {
    _selectedIndex.value = index;
  }

  void updateUsedStorage(double bytes) {
    _usedStorage.value = bytes;
  }

  void logout() {
    // Add logout logic here
  }
}
