import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

class TermsOfServiceScreen extends StatelessWidget {
  const TermsOfServiceScreen({super.key});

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
          'Terms of Service',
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
                        child: const Icon(Icons.gavel_outlined, color: Colors.orange, size: 20),
                      ),
                      const SizedBox(width: 12),
                      const Text(
                        'Terms of Service',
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
                  _buildInfoRow('Jurisdiction', 'United Arab Emirates'),
                ],
              ),
            ),
            const SizedBox(height: 24),
            
            // Content Sections
            _buildSection(
              '1. Acceptance of Terms',
              'By accessing and using the Falcon Hire mobile application, you accept and agree to be bound by the terms and provision of this agreement.',
            ),
            
            _buildSection(
              '2. Service Description',
              'Falcon Hire is a platform that connects GCC travelers with car hire providers in Europe. We facilitate quote requests and provide travel recommendations but do not directly provide car rental services.',
            ),
            
            _buildSection(
              '3. User Responsibilities',
              '''• Provide accurate and complete information when using our services
• Maintain the confidentiality of your account credentials
• Use the service only for lawful purposes
• Respect the intellectual property rights of Falcon Hire and third parties''',
            ),
            
            _buildSection(
              '4. Service Availability',
              'We strive to maintain service availability but cannot guarantee uninterrupted access. We reserve the right to modify, suspend, or discontinue services with reasonable notice.',
            ),
            
            _buildSection(
              '5. Third-Party Services',
              'Our platform may connect you with third-party car rental providers. We are not responsible for the services, policies, or actions of these third parties.',
            ),
            
            _buildSection(
              '6. Limitation of Liability',
              'Falcon Hire shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of our services.',
            ),
            
            _buildSection(
              '7. Intellectual Property',
              'All content, trademarks, and intellectual property on the Falcon Hire platform are owned by us or our licensors and are protected by applicable laws.',
            ),
            
            _buildSection(
              '8. Data Protection',
              'Your use of our services is also governed by our Privacy Policy, which forms an integral part of these Terms of Service.',
            ),
            
            _buildSection(
              '9. Termination',
              'We may terminate or suspend your access to our services at any time, with or without cause, with reasonable notice.',
            ),
            
            _buildSection(
              '10. Governing Law',
              'These Terms of Service are governed by the laws of the United Arab Emirates. Any disputes shall be resolved in the courts of Dubai.',
            ),
            
            _buildSection(
              '11. Changes to Terms',
              'We reserve the right to modify these terms at any time. Changes will be effective upon posting in the application.',
            ),
            
            _buildSection(
              '12. Contact Information',
              '''For questions about these Terms of Service, please contact us:

Email: legal@falconhire.com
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
                  const Icon(Icons.handshake_outlined, color: Colors.orange, size: 32),
                  const SizedBox(height: 8),
                  const Text(
                    'Fair & Transparent',
                    style: TextStyle(
                      color: Colors.orange,
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Our terms are designed to protect both you and our service',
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
