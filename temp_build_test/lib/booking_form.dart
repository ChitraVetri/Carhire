import 'package:car_hire_app/country_service.dart';
import 'package:car_hire_app/quote_service.dart';
import 'package:flutter/material.dart';

class BookingForm extends StatefulWidget {
  const BookingForm({super.key});

  @override
  State<BookingForm> createState() => _BookingFormState();
}

class _BookingFormState extends State<BookingForm> {
  final List<GlobalKey<FormState>> _formKeys = [
    GlobalKey<FormState>(),
    GlobalKey<FormState>(),
    GlobalKey<FormState>(),
    GlobalKey<FormState>(),
  ];
  final _quoteService = QuoteService();
  final _countryService = CountryService();

  List<String> _countries = [];
  bool _isCountriesLoading = true;

  String? _country;
  String? _experience;
  String? _vehicleCategory;
  String? _contactMethod;

  bool _isSubmitting = false;
  int _currentStep = 0;

  @override
  void initState() {
    super.initState();
    _fetchCountries();
  }

  Future<void> _fetchCountries() async {
    final result = await _countryService.getCountries();
    if (mounted) {
      setState(() {
        if (result['success']) {
          _countries = List<String>.from(result['data'].map((c) => c['name']));
        } else {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Error fetching countries: ${result['error']}')),
          );
        }
        _isCountriesLoading = false;
      });
    }
  }

  void _onStepContinue() {
    if (_formKeys[_currentStep].currentState!.validate()) {
      if (_currentStep < 3) {
        setState(() => _currentStep += 1);
      } else {
        _submitQuoteRequest();
      }
    }
  }

  void _submitQuoteRequest() async {
    bool allValid = true;
    for (var formKey in _formKeys) {
      if (!formKey.currentState!.validate()) {
        allValid = false;
      }
    }

    if (allValid) {
      setState(() => _isSubmitting = true);

      final result = await _quoteService.requestQuote(
        city: _country!,
        experience: _experience!,
        vehicleCategory: _vehicleCategory!,
        contactMethod: _contactMethod!,
      );

      setState(() => _isSubmitting = false);

      if (mounted) {
        if (result['success']) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Quote request submitted successfully!')),
          );
          for (var formKey in _formKeys) {
            formKey.currentState!.reset();
          }
          setState(() {
            _country = null;
            _experience = null;
            _vehicleCategory = null;
            _contactMethod = null;
            _currentStep = 0;
          });
        } else {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to submit request: ${result['error']}')),
          );
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Stepper(
      type: StepperType.vertical,
      currentStep: _currentStep,
      onStepTapped: (int index) => setState(() => _currentStep = index),
      onStepContinue: _onStepContinue,
      onStepCancel: () {
        if (_currentStep > 0) {
          setState(() => _currentStep -= 1);
        }
      },
      controlsBuilder: (BuildContext context, ControlsDetails details) {
        return Padding(
          padding: const EdgeInsets.only(top: 16.0),
          child: Row(
            children: <Widget>[
              if (_currentStep == 3)
                Expanded(
                  child: ElevatedButton(
                    onPressed: _isSubmitting ? null : _submitQuoteRequest,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Theme.of(context).colorScheme.primary,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    child: _isSubmitting
                        ? const SizedBox(width: 24, height: 24, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                        : Text('Request Quote', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Theme.of(context).colorScheme.onPrimary)),
                  ),
                )
              else
                ElevatedButton(
                  onPressed: details.onStepContinue,
                  child: const Text('Continue'),
                ),
              if (_currentStep != 0)
                TextButton(
                  onPressed: details.onStepCancel,
                  child: const Text('Back'),
                ),
            ],
          ),
        );
      },
      steps: [
        Step(
          title: const Text('Country'),
          content: Form(
            key: _formKeys[0],
            child: _isCountriesLoading
                ? const Center(child: CircularProgressIndicator())
                : _buildDropdown(_countries, 'Country', _country, (value) => setState(() => _country = value)),
          ),
          isActive: _currentStep >= 0,
        ),
        Step(
          title: const Text('Experience'),
          content: Form(
            key: _formKeys[1],
            child: _buildDropdown(['Luxury', 'Sports', 'Family'], 'Experience', _experience, (value) => setState(() => _experience = value)),
          ),
          isActive: _currentStep >= 1,
        ),
        Step(
          title: const Text('Vehicle Category'),
          content: Form(
            key: _formKeys[2],
            child: _buildDropdown(['SUV', 'Sedan', 'Hatchback'], 'Vehicle Category', _vehicleCategory, (value) => setState(() => _vehicleCategory = value)),
          ),
          isActive: _currentStep >= 2,
        ),
        Step(
          title: const Text('Contact Method'),
          content: Form(
            key: _formKeys[3],
            child: _buildDropdown(['Email', 'WhatsApp', 'Call'], 'Contact Method', _contactMethod, (value) => setState(() => _contactMethod = value)),
          ),
          isActive: _currentStep >= 3,
        ),
      ],
    );
  }

  Widget _buildDropdown(List<String> items, String label, String? currentValue, ValueChanged<String?> onChanged) {
    return DropdownButtonFormField<String>(
      value: currentValue,
      decoration: InputDecoration(
        labelText: label,
        labelStyle: const TextStyle(color: Colors.white70),
        filled: true,
        fillColor: Colors.white.withOpacity(0.1),
        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
      ),
      dropdownColor: Colors.grey[800],
      style: const TextStyle(color: Colors.white),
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
}

