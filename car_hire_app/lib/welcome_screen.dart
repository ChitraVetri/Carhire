import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:intl/intl.dart';
import 'package:car_hire_app/auth_modal.dart';
import 'package:car_hire_app/auth_service.dart';
import 'package:car_hire_app/consent_screen.dart';
import 'package:car_hire_app/country_service.dart';
import 'package:car_hire_app/my_quotes_screen.dart';
import 'package:car_hire_app/profile_screen.dart';
import 'package:car_hire_app/support_screen.dart';
import 'package:car_hire_app/quote_service.dart';
import 'package:car_hire_app/main_screen.dart';
import 'package:car_hire_app/l10n/generated/app_localizations.dart';
import 'package:car_hire_app/main.dart';

class WelcomeScreen extends StatefulWidget {
  const WelcomeScreen({super.key});

  @override
  State<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends State<WelcomeScreen> with TickerProviderStateMixin {
  final _formKey = GlobalKey<FormState>();
  final AuthService _authService = AuthService();
  final CountryService _countryService = CountryService();
  final QuoteService _quoteService = QuoteService();

  String? _country;
  String? _experience;
  String? _contactMethod;
  List<String> _countries = [];
  bool _isCountriesLoading = true;
  bool _isSubmitting = false;
  DateTime? _startDate;
  DateTime? _endDate;
  final TextEditingController _whatsappController = TextEditingController();
  bool _marketingConsent = false;
  
  late PageController _pageController;
  late Timer _timer;
  int _currentPage = 0;

  bool _isAuthenticated = false;

  @override
  void initState() {
    super.initState();
    _checkAuthentication();
    _fetchCountries();
    _pageController = PageController(viewportFraction: 0.9);
    _startAutoSlide();
  }

  @override
  void dispose() {
    _timer.cancel();
    _pageController.dispose();
    _whatsappController.dispose();
    super.dispose();
  }

  void _startAutoSlide() {
    _timer = Timer.periodic(const Duration(seconds: 4), (timer) {
      if (_currentPage < 4) {
        _currentPage++;
      } else {
        _currentPage = 0;
      }
      _pageController.animateToPage(
        _currentPage,
        duration: const Duration(milliseconds: 800),
        curve: Curves.easeInOut,
      );
    });
  }

  Future<void> _checkAuthentication() async {
    final bool isAuthenticated = await _authService.isAuthenticated();
    if (mounted) {
      setState(() {
        _isAuthenticated = isAuthenticated;
      });
    }
  }

  Future<void> _fetchCountries() async {
    setState(() {
      _isCountriesLoading = true;
    });

    try {
      final result = await _countryService.getCountries();
      if (mounted) {
        if (result['success']) {
          final List<dynamic> countryData = result['data'];
          setState(() {
            _countries = countryData.map((country) => country['name'].toString()).toList();
            _isCountriesLoading = false;
          });
        } else {
          // Use fallback data on API failure
          setState(() {
            _countries = ['France', 'Spain'];
            _isCountriesLoading = false;
          });
          
          if (mounted) {
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text('Network issue: ${result['error']}. Using offline data.'),
                backgroundColor: Colors.orange,
                duration: const Duration(seconds: 3),
              ),
            );
          }
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _countries = ['France', 'Spain'];
          _isCountriesLoading = false;
        });
        
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Connection failed. Using offline country data.'),
            backgroundColor: Colors.orange,
            duration: Duration(seconds: 3),
          ),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF0A0A0A),
      body: CustomScrollView(
        slivers: [
          _buildModernAppBar(),
          SliverToBoxAdapter(
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 800),
              curve: Curves.easeOutCubic,
              child: Column(
                children: [
                  _buildHeroSection(),
                  const SizedBox(height: 40),
                  _buildQuoteRequestCard(),
                  const SizedBox(height: 30),
                  _buildLuxuryTaglineSection(),
                  const SizedBox(height: 40),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildModernAppBar() {
    return SliverAppBar(
      expandedHeight: 120,
      floating: false,
      pinned: true,
      backgroundColor: Colors.transparent,
      elevation: 0,
      flexibleSpace: FlexibleSpaceBar(
        background: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [Color(0xFF1A1A1A), Color(0xFF0A0A0A)],
            ),
          ),
        ),
      ),
      title: Row(
        mainAxisAlignment: MainAxisAlignment.end,
        children: [
          _buildProfileIcon(),
        ],
      ),
    );
  }

  // Helper: travel dates row
  Widget _buildDateRow() {
    final df = DateFormat('yMMMd');
    return Row(
      children: [
        Expanded(
          child: InkWell(
            onTap: () async {
              final picked = await showDatePicker(
                context: context,
                initialDate: DateTime.now(),
                firstDate: DateTime.now(),
                lastDate: DateTime.now().add(const Duration(days: 365)),
              );
              if (picked != null) setState(() => _startDate = picked);
            },
            child: _buildDateBox('Start date', _startDate == null ? null : df.format(_startDate!)),
          ),
        ),
        const SizedBox(width: 12),
        Expanded(
          child: InkWell(
            onTap: () async {
              final base = _startDate ?? DateTime.now();
              final picked = await showDatePicker(
                context: context,
                initialDate: base.add(const Duration(days: 1)),
                firstDate: base,
                lastDate: base.add(const Duration(days: 365)),
              );
              if (picked != null) setState(() => _endDate = picked);
            },
            child: _buildDateBox('End date', _endDate == null ? null : df.format(_endDate!)),
          ),
        ),
      ],
    );
  }

  Widget _buildDateBox(String label, String? value) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.1)),
      ),
      child: Row(
        children: [
          const Icon(Icons.date_range, color: Colors.orange, size: 20),
          const SizedBox(width: 10),
          Text(value ?? label, style: TextStyle(color: value == null ? Colors.white54 : Colors.white)),
        ],
      ),
    );
  }

  Widget _buildWhatsAppField() {
    return TextFormField(
      controller: _whatsappController,
      keyboardType: TextInputType.phone,
      style: const TextStyle(color: Colors.white),
      decoration: InputDecoration(
        labelText: 'WhatsApp (optional)',
        labelStyle: const TextStyle(color: Colors.white70),
        prefixIcon: const Icon(Icons.chat, color: Colors.green),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: BorderSide(color: Colors.white.withOpacity(0.1)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(16),
          borderSide: const BorderSide(color: Colors.orange),
        ),
      ),
    );
  }

  Widget _buildMarketingConsent() {
    return Row(
      children: [
        Checkbox(
          value: _marketingConsent,
          onChanged: (v) => setState(() => _marketingConsent = v ?? false),
        ),
        const Expanded(
          child: Text('I agree to receive updates and offers', style: TextStyle(color: Colors.white70)),
        ),
      ],
    );
  }

  Widget _buildModernFindMatchButton() {
    return Container(
      width: double.infinity,
      height: 56,
      margin: const EdgeInsets.only(bottom: 20),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        decoration: BoxDecoration(
          gradient: LinearGradient(
            colors: _isSubmitting
                ? [Colors.grey.withOpacity(0.5), Colors.grey.withOpacity(0.3)]
                : [const Color(0xFFFF9500), const Color(0xFFFF6B00)],
          ),
          borderRadius: BorderRadius.circular(28),
          boxShadow: _isSubmitting
              ? []
              : [
                  BoxShadow(
                    color: Colors.orange.withOpacity(0.3),
                    blurRadius: 20,
                    offset: const Offset(0, 10),
                  ),
                  BoxShadow(
                    color: Colors.orange.withOpacity(0.1),
                    blurRadius: 40,
                    offset: const Offset(0, 20),
                  ),
                ],
        ),
        child: Material(
          color: Colors.transparent,
          borderRadius: BorderRadius.circular(28),
          child: InkWell(
            borderRadius: BorderRadius.circular(28),
            onTap: _isSubmitting ? null : _goToConsent,
            child: Center(
              child: _isSubmitting
                  ? const SizedBox(
                      height: 24,
                      width: 24,
                      child: CircularProgressIndicator(
                        strokeWidth: 2.5,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    )
                  : Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(Icons.search_rounded, color: Colors.white, size: 22),
                        const SizedBox(width: 12),
                        Text(
                          AppLocalizations.of(context)!.findMyMatch,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 18,
                            fontWeight: FontWeight.w600,
                            letterSpacing: 0.5,
                          ),
                        ),
                      ],
                    ),
            ),
          ),
        ),
      ),
    );
  }

  void _goToConsent() async {
    if (_formKey.currentState!.validate()) {
      if (_country == null || _experience == null || _contactMethod == null) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Please complete all fields.')));
        return;
      }
      // Require login before proceeding
      final authed = await _authService.isAuthenticated();
      if (!authed) {
        _showAuthModal();
        return;
      }
      if (!mounted) return;
      Navigator.push(
        context,
        MaterialPageRoute(
          builder: (_) => ConsentScreen(
            city: _country!,
            experience: _experience!,
            contactMethod: _contactMethod!,
            whatsapp: _whatsappController.text.isEmpty ? null : _whatsappController.text,
            startDate: _startDate,
            endDate: _endDate,
          ),
        ),
      );
    }
  }

  Widget _buildHeroSection() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20),
      child: Column(
        children: [
          const SizedBox(height: 20),
          // Animated logo
          Hero(
            tag: 'app_logo',
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 1000),
              curve: Curves.elasticOut,
              child: Container(
                width: 140,
                height: 140,
                decoration: BoxDecoration(
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.2),
                      blurRadius: 20,
                      offset: const Offset(0, 8),
                    ),
                  ],
                ),
                child: RepaintBoundary(
                  child: kIsWeb 
                    ? Image.asset(
                        'assets/images/swift_hire_logo.png',
                        width: 140,
                        height: 140,
                        fit: BoxFit.contain,
                        filterQuality: FilterQuality.high,
                        isAntiAlias: true,
                        // Web-specific optimizations
                        gaplessPlayback: true,
                        // Force pixel-perfect rendering
                        alignment: Alignment.center,
                      )
                    : Image.asset(
                        'assets/images/swift_hire_logo.png',
                        width: 140,
                        height: 140,
                        fit: BoxFit.contain,
                        filterQuality: FilterQuality.high,
                        isAntiAlias: true,
                      ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 32),
          // Main title with animation
          AnimatedDefaultTextStyle(
            duration: const Duration(milliseconds: 800),
            style: const TextStyle(
              color: Colors.white,
              fontSize: 32,
              fontWeight: FontWeight.w700,
              letterSpacing: 0.5,
              height: 1.3,
            ),
            child: Text(
              AppLocalizations.of(context)!.welcomeHeadline,
              textAlign: TextAlign.center,
            ),
          ),
          const SizedBox(height: 12),
          AnimatedDefaultTextStyle(
            duration: const Duration(milliseconds: 800),
            style: TextStyle(
              color: Colors.white.withOpacity(0.85),
              fontSize: 16,
              fontWeight: FontWeight.w400,
              height: 1.4,
            ),
            child: Text(
              AppLocalizations.of(context)!.welcomeSubtext,
              textAlign: TextAlign.center,
            ),
          ),
          // Guest hint
          if (!_isAuthenticated) ...[
            const SizedBox(height: 16),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              decoration: BoxDecoration(
                color: Colors.orange.withOpacity(0.1),
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: Colors.orange.withOpacity(0.3)),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.info_outline, color: Colors.orange.shade300, size: 16),
                  const SizedBox(width: 8),
                  Text(
                    AppLocalizations.of(context)!.guestHint,
                    style: TextStyle(
                      color: Colors.orange.shade300,
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildQuoteRequestCard() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 16),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF2A2A2A), Color(0xFF1A1A1A)],
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.2),
            blurRadius: 25,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header with icon and title
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: Colors.orange.withOpacity(0.15),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(Icons.directions_car_rounded, color: Colors.orange, size: 20),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      AppLocalizations.of(context)!.requestQuote,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 0.3,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 24),
              // Form fields with improved spacing
              _buildModernDropdownField(
                AppLocalizations.of(context)!.country,
                _country,
                _isCountriesLoading ? ['Loading...'] : _countries,
                (value) => setState(() => _country = value),
                Icons.public_rounded,
                enabled: !_isCountriesLoading,
              ),
              const SizedBox(height: 16),
              // Travel dates
              _buildDateRow(),
              const SizedBox(height: 16),
              _buildModernDropdownField(
                AppLocalizations.of(context)!.experienceLevel,
                _experience,
                [
                  'Supercars & Exotics',
                  'Luxury SUVs (family + prestige)',
                  'Executive Sedans & Grand Tourers',
                  'Convertibles & Cabriolets'
                ],
                (value) => setState(() => _experience = value),
                Icons.trending_up_rounded,
              ),
              const SizedBox(height: 16),
              _buildModernDropdownField(
                AppLocalizations.of(context)!.contactMethod,
                _contactMethod,
                ['Email', 'Phone', 'SMS'],
                (value) => setState(() => _contactMethod = value),
                Icons.contact_phone_rounded,
              ),
              const SizedBox(height: 16),
              // WhatsApp optional
              _buildWhatsAppField(),
              const SizedBox(height: 12),
              // Marketing consent
              _buildMarketingConsent(),
              const SizedBox(height: 28),
              _buildModernFindMatchButton(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildModernDropdownField(
    String label,
    String? value,
    List<String> items,
    ValueChanged<String?> onChanged,
    IconData icon, {
    bool enabled = true,
  }) {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.05),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(
          color: value != null ? Colors.orange.withOpacity(0.5) : Colors.white.withOpacity(0.1),
        ),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
        child: DropdownButtonFormField<String>(
          value: value,
          decoration: InputDecoration(
            labelText: label,
            labelStyle: TextStyle(color: Colors.white.withOpacity(0.7)),
            border: InputBorder.none,
            prefixIcon: Icon(icon, color: Colors.orange, size: 20),
          ),
          dropdownColor: const Color(0xFF2A2A2A),
          style: const TextStyle(color: Colors.white, fontSize: 16),
          items: items.map((String item) {
            return DropdownMenuItem<String>(
              value: item,
              child: Text(item, style: const TextStyle(color: Colors.white)),
            );
          }).toList(),
          onChanged: enabled ? onChanged : null,
          validator: (value) {
            if (value == null || value.isEmpty) {
              return 'Please select $label';
            }
            return null;
          },
        ),
      ),
    );
  }

  Widget _buildModernSubmitButton() {
    return AnimatedContainer(
      duration: const Duration(milliseconds: 300),
      width: double.infinity,
      height: 56,
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: _isSubmitting 
            ? [Colors.grey.withOpacity(0.5), Colors.grey.withOpacity(0.3)]
            : [const Color(0xFFFF9500), const Color(0xFFFF6B00)],
        ),
        borderRadius: BorderRadius.circular(16),
        boxShadow: _isSubmitting ? [] : [
          BoxShadow(
            color: Colors.orange.withOpacity(0.4),
            blurRadius: 15,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: _isSubmitting ? null : _submitQuoteRequest,
          child: Center(
            child: _isSubmitting
                ? const SizedBox(
                    height: 24,
                    width: 24,
                    child: CircularProgressIndicator(
                      strokeWidth: 2,
                      valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                    ),
                  )
                : const Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.send, color: Colors.white, size: 20),
                      SizedBox(width: 8),
                      Text(
                        'Get Instant Quote',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 0.5,
                        ),
                      ),
                    ],
                  ),
          ),
        ),
      ),
    );
  }

  Widget _buildLuxuryTaglineSection() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20),
      child: _buildTaglineCarousel(),
    );
  }

  Widget _buildTaglineCarousel() {
    final taglines = [
      {
        'text': 'Luxury on wheels, memories on roads.',
        'image': 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        'country': 'France'
      },
      {
        'text': 'Drive elegance through historic streets.',
        'image': 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        'country': 'Spain'
      },
      {
        'text': 'Turn every journey into a statement.',
        'image': 'https://images.unsplash.com/photo-1502602898536-47ad22581b52?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        'country': 'France'
      },
      {
        'text': 'Your holiday deserves a luxury ride.',
        'image': 'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        'country': 'Spain'
      },
      {
        'text': 'Arrive in style, leave an impression.',
        'image': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
        'country': 'France'
      },
    ];

    return Container(
      height: 280,
      child: PageView.builder(
        controller: _pageController,
        itemCount: taglines.length,
        itemBuilder: (context, index) {
          final tagline = taglines[index];
          return Container(
            margin: const EdgeInsets.symmetric(horizontal: 8),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(24),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.4),
                  blurRadius: 20,
                  offset: const Offset(0, 10),
                ),
              ],
            ),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(24),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  // Background image
                  Image.network(
                    tagline['image']!,
                    fit: BoxFit.cover,
                    errorBuilder: (context, error, stackTrace) {
                      return Container(
                        decoration: const BoxDecoration(
                          gradient: LinearGradient(
                            colors: [Color(0xFF2A2A2A), Color(0xFF1A1A1A)],
                          ),
                        ),
                        child: const Icon(Icons.image, color: Colors.white54, size: 50),
                      );
                    },
                  ),
                  // Gradient overlay
                  Container(
                    decoration: BoxDecoration(
                      gradient: LinearGradient(
                        begin: Alignment.topCenter,
                        end: Alignment.bottomCenter,
                        colors: [
                          Colors.transparent,
                          Colors.black.withOpacity(0.3),
                          Colors.black.withOpacity(0.8),
                        ],
                        stops: const [0.0, 0.5, 1.0],
                      ),
                    ),
                  ),
                  // Content
                  Positioned(
                    bottom: 0,
                    left: 0,
                    right: 0,
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                            decoration: BoxDecoration(
                              color: Colors.orange.withOpacity(0.9),
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              tagline['country']!,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          const SizedBox(height: 12),
                          Text(
                            tagline['text']!,
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                              height: 1.3,
                              shadows: [
                                Shadow(
                                  offset: Offset(0, 2),
                                  blurRadius: 4,
                                  color: Colors.black54,
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _buildAuthSection() {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [Color(0xFF2A2A2A), Color(0xFF1A1A1A)],
        ),
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: Colors.orange.withOpacity(0.3)),
        boxShadow: [
          BoxShadow(
            color: Colors.orange.withOpacity(0.1),
            blurRadius: 20,
            offset: const Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.orange.withOpacity(0.1),
              borderRadius: BorderRadius.circular(50),
            ),
            child: const Icon(Icons.account_circle, color: Colors.orange, size: 32),
          ),
          const SizedBox(height: 16),
          const Text(
            'Join Swift Hire Today',
            style: TextStyle(
              color: Colors.white,
              fontSize: 22,
              fontWeight: FontWeight.bold,
              letterSpacing: 0.5,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Sign up for exclusive deals and faster bookings',
            style: TextStyle(
              color: Colors.white.withOpacity(0.8),
              fontSize: 16,
              height: 1.4,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 24),
          Container(
            width: double.infinity,
            height: 56,
            decoration: BoxDecoration(
              gradient: const LinearGradient(
                colors: [Color(0xFFFF9500), Color(0xFFFF6B00)],
              ),
              borderRadius: BorderRadius.circular(16),
              boxShadow: [
                BoxShadow(
                  color: Colors.orange.withOpacity(0.4),
                  blurRadius: 15,
                  offset: const Offset(0, 8),
                ),
              ],
            ),
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(16),
                onTap: _showAuthModal,
                child: const Center(
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.login, color: Colors.white, size: 20),
                      SizedBox(width: 8),
                      Text(
                        'Sign In or Create Account',
                        style: TextStyle(
                          color: Colors.white,
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                          letterSpacing: 0.5,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildRecommendedSection() {
    return Padding(
      padding: const EdgeInsets.all(16.0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Recommended for you',
            style: TextStyle(
              fontSize: 24,
              fontWeight: FontWeight.bold,
              color: Colors.black,
            ),
          ),
          const SizedBox(height: 16),
          SizedBox(
            height: 250, // Give a fixed height to the card
            child: Row(
              children: [
                // Early bird card
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: Colors.grey.shade100,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          height: 80,
                          decoration: BoxDecoration(
                            borderRadius: BorderRadius.circular(8),
                            image: const DecorationImage(
                              image: NetworkImage('https://images.unsplash.com/photo-1494905998402-395d579af36f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'),
                              fit: BoxFit.cover,
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                        const Text(
                          'Early bird',
                          style: TextStyle(
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(height: 8),
                        const Text(
                          'If you book ahead of time, you might find some great deals. Plus...',
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.grey,
                          ),
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                        ),
                        const Spacer(),
                        const Text(
                          'More info',
                          style: TextStyle(
                            fontSize: 14,
                            color: Colors.blue,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildToggleButton(String text, IconData icon, bool isSelected, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        decoration: BoxDecoration(
          color: isSelected ? Colors.black : Colors.grey.shade200,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              icon,
              color: isSelected ? Colors.white : Colors.grey.shade600,
              size: 20,
            ),
            const SizedBox(width: 8),
            Text(
              text,
              style: TextStyle(
                color: isSelected ? Colors.white : Colors.grey.shade600,
                fontWeight: FontWeight.bold,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildProfileIcon() {
    return PopupMenuButton<String>(
      icon: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.1),
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: Colors.white.withOpacity(0.2)),
        ),
        child: const Icon(Icons.person_outline, color: Colors.white, size: 20),
      ),
      color: const Color(0xFF1A1A1A),
      elevation: 8,
      offset: const Offset(0, 45),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      onSelected: (value) async {
        switch (value) {
          case 'login':
            _showAuthModal();
            break;
          case 'quotes':
            Navigator.push(context, MaterialPageRoute(builder: (_) => MyQuotesScreen()));
            break;
          case 'profile':
            Navigator.push(context, MaterialPageRoute(builder: (_) => const ProfileScreen()))
                .then((_) => _checkAuthentication());
            break;
          case 'support':
            Navigator.push(context, MaterialPageRoute(builder: (_) => SupportScreen()));
            break;
          case 'language':
            _showLanguageSelector();
            break;
          case 'logout':
            await _authService.logout();
            if (!mounted) return;
            setState(() => _isAuthenticated = false);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: const Row(
                  children: [
                    Icon(Icons.check_circle, color: Colors.white, size: 20),
                    SizedBox(width: 8),
                    Text('Signed out successfully'),
                  ],
                ),
                backgroundColor: Colors.green.shade600,
                behavior: SnackBarBehavior.floating,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
              ),
            );
            break;
        }
      },
      itemBuilder: (context) {
        final l10n = AppLocalizations.of(context)!;
        if (_isAuthenticated) {
          return [
            _buildMenuItem(Icons.receipt_long_outlined, l10n.myQuotes, 'quotes'),
            _buildMenuItem(Icons.person_outline, l10n.profile, 'profile'),
            _buildMenuItem(Icons.support_agent_outlined, l10n.support, 'support'),
            _buildMenuItem(Icons.language, l10n.language, 'language'),
            const PopupMenuDivider(height: 1),
            _buildMenuItem(Icons.logout, l10n.signOut, 'logout', isDestructive: true),
          ];
        } else {
          return [
            _buildMenuItem(Icons.login, '${l10n.signInLink} / ${l10n.signUpLink}', 'login'),
            _buildMenuItem(Icons.support_agent_outlined, l10n.support, 'support'),
            _buildMenuItem(Icons.language, l10n.language, 'language'),
          ];
        }
      },
    );
  }

  PopupMenuItem<String> _buildMenuItem(IconData icon, String text, String value, {bool isDestructive = false}) {
    return PopupMenuItem<String>(
      value: value,
      height: 48,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 4),
        child: Row(
          children: [
            Icon(
              icon,
              color: isDestructive ? Colors.red.shade400 : Colors.white70,
              size: 20,
            ),
            const SizedBox(width: 12),
            Text(
              text,
              style: TextStyle(
                color: isDestructive ? Colors.red.shade400 : Colors.white,
                fontSize: 14,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showAuthModal() async {
    final result = await showModalBottomSheet<dynamic>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => DraggableScrollableSheet(
        initialChildSize: 0.6,
        minChildSize: 0.4,
        maxChildSize: 0.9,
        builder: (_, controller) => Container(
          decoration: const BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
          ),
          child: SingleChildScrollView(
            controller: controller,
            child: const AuthModal(),
          ),
        ),
      ),
    );

    if (result == true) {
      _checkAuthentication();
      // Rebuild MainScreen to update tabs after login
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(builder: (_) => MainScreen(initialIndex: 0)),
      );
    }
  }

  void _submitQuoteRequest() async {
    if (_formKey.currentState!.validate()) {
      final bool isAuthenticated = await _authService.isAuthenticated();
      // Use the freshly fetched auth state instead of the possibly stale field
      if (!isAuthenticated) {
        _showAuthModal();
        return;
      }

      setState(() => _isSubmitting = true);

      final result = await _quoteService.requestQuote(
        city: _country!,
        experience: _experience!,
        contactMethod: _contactMethod!,
      );

      setState(() => _isSubmitting = false);

      if (mounted) {
        if (result['success']) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Quote request submitted successfully!')),
          );
          _formKey.currentState!.reset();
          setState(() {
            _country = null;
            _experience = null;
            _contactMethod = null;
          });
          // Navigate to MainScreen on the My Quotes tab after successful submission
          if (!mounted) return;
          Navigator.pushReplacement(
            context,
            MaterialPageRoute(builder: (_) => MainScreen(initialIndex: 1)),
          );
        } else {
          final err = result['error']?.toString() ?? 'Unknown error';
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to submit request: $err')),
          );
        }
      }
    }
  }


  Widget _buildDropdown(List<String> items, String label, String? currentValue, ValueChanged<String?> onChanged, IconData icon) {
    return DropdownButtonFormField<String>(
      value: currentValue,
      isExpanded: true,
      decoration: InputDecoration(
        labelText: label,
        labelStyle: TextStyle(color: Colors.grey.shade600),
        prefixIcon: Icon(icon, color: Colors.grey),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: BorderSide(color: Colors.grey.shade300),
        ),
      ),
      items: items.map((String value) {
        return DropdownMenuItem<String>(
          value: value,
          child: Text(value),
        );
      }).toList(),
      onChanged: onChanged,
      validator: (value) => value == null ? 'Please select an option' : null,
    );
  }

  void _showLanguageSelector() {
    showDialog(
      context: context,
      builder: (BuildContext context) {
        return AlertDialog(
          backgroundColor: const Color(0xFF1A1A1A),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          title: Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: Colors.orange.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(8),
                ),
                child: const Icon(Icons.language, color: Colors.orange, size: 20),
              ),
              const SizedBox(width: 12),
              Text(
                AppLocalizations.of(context)!.language,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 20,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ],
          ),
          content: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              _buildLanguageOption(
                AppLocalizations.of(context)!.english,
                'en',
                Icons.language,
                Localizations.localeOf(context).languageCode == 'en',
              ),
              const SizedBox(height: 12),
              _buildLanguageOption(
                AppLocalizations.of(context)!.arabic,
                'ar',
                Icons.language,
                Localizations.localeOf(context).languageCode == 'ar',
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildLanguageOption(String name, String code, IconData icon, bool isSelected) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: () {
          Navigator.pop(context);
          _changeLanguage(code);
        },
        child: Container(
          width: double.infinity,
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: isSelected ? Colors.orange.withOpacity(0.1) : Colors.transparent,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(
              color: isSelected ? Colors.orange.withOpacity(0.5) : Colors.grey.withOpacity(0.2),
            ),
          ),
          child: Row(
            children: [
              Icon(
                icon,
                color: isSelected ? Colors.orange : Colors.white70,
                size: 20,
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  name,
                  style: TextStyle(
                    color: isSelected ? Colors.orange : Colors.white,
                    fontSize: 16,
                    fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
                  ),
                ),
              ),
              if (isSelected)
                const Icon(
                  Icons.check_circle,
                  color: Colors.orange,
                  size: 20,
                ),
            ],
          ),
        ),
      ),
    );
  }

  void _changeLanguage(String languageCode) {
    final newLocale = Locale(languageCode);
    SwiftHireApp.setLocale(context, newLocale);
    
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            const Icon(Icons.language, color: Colors.white, size: 20),
            const SizedBox(width: 8),
            Text(
              languageCode == 'ar' ? 'تم تغيير اللغة إلى العربية' : 'Language changed to English',
            ),
          ],
        ),
        backgroundColor: Colors.orange.shade600,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
      ),
    );
  }

}


