import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

class PrivacyPolicyScreen extends StatelessWidget {
  const PrivacyPolicyScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0A0A0A),
      appBar: AppBar(
        backgroundColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          onPressed: () => Navigator.pop(context),
          icon: const Icon(Icons.arrow_back_ios, color: Colors.white),
        ),
        title: const Text(
          'Privacy Policy',
          style: TextStyle(
            color: Colors.white,
            fontSize: 20,
            fontWeight: FontWeight.w600,
          ),
        ),
        centerTitle: true,
        systemOverlayStyle: SystemUiOverlayStyle.light,
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Header Card
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [Color(0xFF2A2A2A), Color(0xFF1A1A1A)],
                ),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: Colors.orange.withOpacity(0.2)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: Colors.orange.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(8),
                        ),
                        child: const Icon(Icons.privacy_tip_outlined, color: Colors.orange, size: 20),
                      ),
                      const SizedBox(width: 12),
                      const Text(
                        'Privacy Policy',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 24,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  _buildInfoRow('Effective Date', '20 September 2025'),
                  const SizedBox(height: 8),
                  _buildInfoRow('Company', 'Falcon Hire'),
                  const SizedBox(height: 8),
                  _buildInfoRow('Location', 'Dubai Internet City, UAE'),
                ],
              ),
            ),
            const SizedBox(height: 24),
            
            // Content Sections
            _buildSection(
              '1. Introduction',
              'We respect your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, store, and share information when you use our mobile application designed to connect GCC travelers with car hire providers in Europe.',
            ),
            
            _buildSection(
              '2. Data We Collect',
              '''• Personal Information: Name, email address, phone number, WhatsApp number (if provided)
• Travel Preferences: Destination, travel dates, car type preferences  
• Device Information: IP address, device type, operating system, app usage analytics
• Marketing Data: Communication preferences and consent choices''',
            ),
            
            _buildSection(
              '3. How We Use Your Data',
              '''• To provide personalized travel and car hire recommendations
• To communicate offers, updates, and promotions (with your consent)
• To improve app performance, security, and user experience
• To comply with legal obligations under GCC and European data protection laws''',
            ),
            
            _buildSection(
              '4. Legal Basis for Processing',
              '''• Consent: You provide explicit consent when submitting your details
• Legitimate Interest: To improve our services and ensure app security
• Legal Compliance: To meet obligations under applicable laws''',
            ),
            
            _buildSection(
              '5. Data Sharing',
              '''We do not sell your personal data. We may share limited information with:
• Service Providers: For hosting, analytics, and communication tools
• Car Hire Partners: Only when you have expressed interest in receiving offers
• Legal Authorities: If required by law or to protect our rights''',
            ),
            
            _buildSection(
              '6. Data Storage & Security',
              '''• Data is stored securely on servers located in the United Arab Emirates
• Where required by law (e.g., Saudi Arabia), data may be stored locally
• We use encryption, access controls, and monitoring to protect your data''',
            ),
            
            _buildSection(
              '7. Data Retention',
              'We retain your personal data only as long as necessary for the purposes described above, or as required by law. You may request deletion at any time.',
            ),
            
            _buildSection(
              '8. Your Rights',
              '''You may:
• Access the personal data we hold about you
• Request correction of inaccurate or incomplete data
• Request deletion of your data ("right to be forgotten")
• Withdraw consent for marketing communications
• Request data portability (where applicable)''',
            ),
            
            _buildSection(
              '9. Children\'s Privacy',
              'Our app is not directed at children under 18. We do not knowingly collect data from minors.',
            ),
            
            _buildSection(
              '10. International Data Transfers',
              'If your data is transferred outside your country of residence, we ensure appropriate safeguards are in place to protect your information.',
            ),
            
            _buildSection(
              '11. Updates to This Policy',
              'We may update this Privacy Policy from time to time. Any changes will be posted in the app with a revised effective date.',
            ),
            
            _buildSection(
              '12. Contact Us',
              '''If you have questions or requests regarding this Privacy Policy, please contact us:

Email: privacy@falconhire.com
Phone: +971-4-XXXXXXX
Address: Falcon Hire, Dubai Internet City, Dubai, United Arab Emirates''',
            ),
            
            const SizedBox(height: 40),
            
            // Footer
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.orange.withOpacity(0.1),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.orange.withOpacity(0.3)),
              ),
              child: Column(
                children: [
                  const Icon(Icons.verified_user, color: Colors.orange, size: 32),
                  const SizedBox(height: 8),
                  const Text(
                    'Your Privacy Matters',
                    style: TextStyle(
                      color: Colors.orange,
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'We are committed to protecting your personal information',
                    style: TextStyle(
                      color: Colors.white.withOpacity(0.8),
                      fontSize: 14,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
            ),
            
            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }

  Widget _buildInfoRow(String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 100,
          child: Text(
            '$label:',
            style: TextStyle(
              color: Colors.white.withOpacity(0.7),
              fontSize: 14,
              fontWeight: FontWeight.w500,
            ),
          ),
        ),
        Expanded(
          child: Text(
            value,
            style: const TextStyle(
              color: Colors.orange,
              fontSize: 14,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildSection(String title, String content) {
    return Container(
      margin: const EdgeInsets.only(bottom: 20),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF2A2A2A), Color(0xFF1A1A1A)],
        ),
        borderRadius: BorderRadius.circular(16),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.2),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(
              color: Colors.orange,
              fontSize: 18,
              fontWeight: FontWeight.w700,
              letterSpacing: 0.3,
            ),
          ),
          const SizedBox(height: 12),
          Text(
            content,
            style: TextStyle(
              color: Colors.white.withOpacity(0.9),
              fontSize: 15,
              height: 1.6,
              letterSpacing: 0.2,
            ),
          ),
        ],
      ),
    );
  }
}
