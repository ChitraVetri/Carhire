import 'dart:convert';
import 'package:car_hire_app/auth_service.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:http/http.dart' as http;

class CountryService {
  late final String _baseUrl;

  CountryService() {
    _baseUrl = dotenv.env['API_URL'] ?? 'http://localhost:3000';
  }

  Future<Map<String, dynamic>> getCountries() async {
    try {
      final response = await http.get(Uri.parse('$_baseUrl/countries'));

      if (response.statusCode == 200) {
        return {'success': true, 'data': json.decode(response.body)};
      } else {
        final error = json.decode(response.body);
        return {'success': false, 'error': error['message'] ?? 'Failed to fetch countries'};
      }
    } catch (e) {
      return {'success': false, 'error': 'Could not connect to the server.'};
    }
  }
}
