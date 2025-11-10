import 'package:flutter/material.dart';
import 'package:car_hire_app/main_screen.dart';

class ThankYouScreen extends StatelessWidget {
  final String city;
  final String experience;
  final String contactMethod;
  final String? whatsapp;
  final DateTime? startDate;
  final DateTime? endDate;

  const ThankYouScreen({
    super.key,
    required this.city,
    required this.experience,
    required this.contactMethod,
    this.whatsapp,
    this.startDate,
    this.endDate,
  });

  @override
  Widget build(BuildContext context) {
    final details = StringBuffer()
      ..writeln('City: $city')
      ..writeln('Experience: $experience')
      ..writeln('Contact: $contactMethod');

    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: const Text('Thank You', style: TextStyle(color: Colors.white)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.white),
      ),
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            const SizedBox(height: 40),
            const Icon(Icons.check_circle, color: Colors.greenAccent, size: 72),
            const SizedBox(height: 16),
            const Text(
              'We’re matching you with top car hire options in Europe',
              style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            Text(details.toString(), style: const TextStyle(color: Colors.white70), textAlign: TextAlign.center),
            const Spacer(),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                ElevatedButton.icon(
                  onPressed: null,
                  icon: const Icon(Icons.share),
                  label: const Text('Share (coming soon)'),
                ),
                ElevatedButton(
                  onPressed: () {
                    Navigator.pushReplacement(
                      context,
                      MaterialPageRoute(builder: (_) => const MainScreen(initialIndex: 1)),
                    );
                  },
                  child: const Text('View My Quotes'),
                ),
              ],
            ),
            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }
}
