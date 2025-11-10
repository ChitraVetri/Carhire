import 'package:flutter/material.dart';
import 'package:car_hire_app/thank_you_screen.dart';

class ConsentScreen extends StatefulWidget {
  final String city;
  final String experience;
  final String contactMethod;
  final String? whatsapp;
  final DateTime? startDate;
  final DateTime? endDate;

  const ConsentScreen({
    super.key,
    required this.city,
    required this.experience,
    required this.contactMethod,
    this.whatsapp,
    this.startDate,
    this.endDate,
  });

  @override
  State<ConsentScreen> createState() => _ConsentScreenState();
}

class _ConsentScreenState extends State<ConsentScreen> {
  bool _accepted = false;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: const Text('Privacy & Consent', style: TextStyle(color: Colors.white)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.white),
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'How we use your data',
              style: Theme.of(context).textTheme.titleLarge?.copyWith(color: Colors.white),
            ),
            const SizedBox(height: 12),
            const Text(
              'We collect your travel preferences to match you with trusted rental partners. '
              'We do not sell your data. You may receive updates via your selected contact method. '
              'You can request data deletion at any time.',
              style: TextStyle(color: Colors.white70, height: 1.4),
            ),
            const SizedBox(height: 12),
            TextButton(
              onPressed: () {
                showDialog(
                  context: context,
                  builder: (_) => AlertDialog(
                    title: const Text('Privacy Policy'),
                    content: const SingleChildScrollView(
                      child: Text(
                        'Privacy Policy (Template)\n\n'
                        'This is a placeholder privacy policy for Falcon Hire. '
                        'It describes how user data is collected, processed, and stored. '
                        'Please replace this with your real policy when ready.',
                      ),
                    ),
                    actions: [
                      TextButton(onPressed: () => Navigator.pop(context), child: const Text('Close')),
                    ],
                  ),
                );
              },
              child: const Text('View full privacy policy')),
            const Spacer(),
            Row(
              children: [
                Checkbox(
                  value: _accepted,
                  onChanged: (v) => setState(() => _accepted = v ?? false),
                ),
                const Expanded(
                  child: Text('I accept the privacy policy and terms', style: TextStyle(color: Colors.white70)),
                ),
              ],
            ),
            const SizedBox(height: 8),
            SizedBox(
              width: double.infinity,
              height: 52,
              child: ElevatedButton(
                onPressed: !_accepted
                    ? null
                    : () {
                        Navigator.pushReplacement(
                          context,
                          MaterialPageRoute(
                            builder: (_) => ThankYouScreen(
                              city: widget.city,
                              experience: widget.experience,
                              contactMethod: widget.contactMethod,
                              whatsapp: widget.whatsapp,
                              startDate: widget.startDate,
                              endDate: widget.endDate,
                            ),
                          ),
                        );
                      },
                child: const Text('Continue'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
