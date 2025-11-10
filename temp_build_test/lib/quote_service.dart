import 'dart:convert';
import 'package:car_hire_app/auth_service.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:http/http.dart' as http;

class QuoteService {
  final AuthService _authService = AuthService();
  late final String _baseUrl;

  QuoteService() {
    _baseUrl = dotenv.env['API_URL'] ?? 'http://localhost:3000';
  }

  Future<Map<String, dynamic>> requestQuote({
    required String city,
    required String experience,
    required String vehicleCategory,
    required String contactMethod,
  }) async {
    final token = await _authService.getToken();
    if (token == null) {
      return {'success': false, 'error': 'Not authenticated'};
    }

    final response = await http.post(
      Uri.parse('$_baseUrl/quotes/request'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: json.encode({
        'city': city,
        'experience': experience,
        'vehicleCategory': vehicleCategory,
        'contactMethod': contactMethod,
      }),
    );

    if (response.statusCode == 201) {
      return {'success': true, 'data': json.decode(response.body)};
    } else {
      final error = json.decode(response.body);
      return {'success': false, 'error': error['message'] ?? 'Failed to request quote'};
    }
  }

  Future<Map<String, dynamic>> getMyQuotes() async {
    final token = await _authService.getToken();
    if (token == null) {
      return {'success': false, 'error': 'Not authenticated'};
    }

    final response = await http.get(
      Uri.parse('$_baseUrl/quotes'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 200) {
      return {'success': true, 'data': json.decode(response.body)};
    } else {
      final error = json.decode(response.body);
      return {'success': false, 'error': error['message'] ?? 'Failed to fetch quotes'};
    }
  }
}
