import 'package:flutter/material.dart';

class BreadcrumbNav extends StatelessWidget {
  final List<BreadcrumbItem> items;
  final Function(String?) onNavigate;

  const BreadcrumbNav({
    super.key,
    required this.items,
    required this.onNavigate,
  });

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      scrollDirection: Axis.horizontal,
      child: Row(
        children: [
          TextButton.icon(
            onPressed: () => onNavigate(null),
            icon: Icon(
              Icons.home,
              size: 16,
              color: Colors.grey[600],
            ),
            label: Text(
              'My Drive',
              style: TextStyle(
                color: Colors.grey[600],
                fontSize: 14,
              ),
            ),
            style: TextButton.styleFrom(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(6),
              ),
            ),
          ),
          ...items.asMap().entries.map((entry) {
            final index = entry.key;
            final item = entry.value;
            final isLast = index == items.length - 1;

            return Row(
              children: [
                Icon(
                  Icons.chevron_right,
                  size: 18,
                  color: Colors.grey[400],
                ),
                TextButton(
                  onPressed: () => onNavigate(item.id),
                  child: Text(
                    item.name,
                    style: TextStyle(
                      color: isLast ? Colors.grey[900] : Colors.grey[600],
                      fontWeight: isLast ? FontWeight.w500 : FontWeight.normal,
                      fontSize: 14,
                    ),
                  ),
                  style: TextButton.styleFrom(
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(6),
                    ),
                  ),
                ),
              ],
            );
          }).toList(),
        ],
      ),
    );
  }
}

class BreadcrumbItem {
  final String id;
  final String name;

  const BreadcrumbItem({
    required this.id,
    required this.name,
  });
}
