import 'package:flutter/material.dart';
import '../widgets/app_sidebar.dart';

class AppLayout extends StatelessWidget {
  final Widget child;

  const AppLayout({
    super.key,
    required this.child,
  });

  final int _selectedIndex = 0;
  final double _usedStorage = 50 * 1024 * 1024 * 1024; // 50 GB
  final double _totalStorage = 100 * 1024 * 1024 * 1024; // 100 GB

  void _onItemSelected(int index) {
    // Handle navigation
  }

  void _onLogout() {
    // Handle logout
  }

  @override
  Widget build(BuildContext context) {
    final mediaQuery = MediaQuery.of(context);
    final isWideScreen = mediaQuery.size.width > 1200;

    return Scaffold(
      body: Row(
        children: [
          // Sidebar
          AnimatedContainer(
            duration: const Duration(milliseconds: 300),
            width: isWideScreen ? 280 : 0,
            child: AppSidebar(
              selectedIndex: _selectedIndex,
              onItemSelected: _onItemSelected,
              usedStorage: _usedStorage,
              totalStorage: _totalStorage,
              onLogout: _onLogout,
            ),
          ),

          // Main Content
          Expanded(
            child: Column(
              children: [
                // Mobile Header
                if (!isWideScreen)
                  Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 16, vertical: 12),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      border: Border(
                        bottom: BorderSide(color: Colors.grey[200]!),
                      ),
                    ),
                    child: Row(
                      children: [
                        IconButton(
                          icon: const Icon(Icons.menu),
                          onPressed: () {
                            // Show mobile drawer
                          },
                        ),
                        const SizedBox(width: 12),
                        Row(
                          children: [
                            Icon(
                              Icons.cloud,
                              color: const Color(0xFF4285F4),
                              size: 24,
                            ),
                            const SizedBox(width: 8),
                            const Text(
                              'CloudVault',
                              style: TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),

                // Content Area
                Expanded(child: child),
              ],
            ),
          ),
        ],
      ),

      // Mobile Drawer
      drawer: !isWideScreen
          ? Drawer(
              child: AppSidebar(
                selectedIndex: _selectedIndex,
                onItemSelected: _onItemSelected,
                usedStorage: _usedStorage,
                totalStorage: _totalStorage,
                onLogout: _onLogout,
              ),
            )
          : null,
    );
  }
}
