import 'dart:convert';
import 'package:car_hire_app/auth_service.dart';
import 'package:car_hire_app/car.dart';
import 'package:http/http.dart' as http;

class CarService {
  final String _baseUrl = 'http://localhost:3000'; // Base URL for the API
  final AuthService _authService = AuthService();

  Future<List<Car>> searchCars(String pickupDateTime, String dropoffDateTime, String country) async {
    final token = await _authService.getToken();
    if (token == null) {
      throw Exception('Not authenticated');
    }

    final response = await http.post(
      Uri.parse('$_baseUrl/cars/search'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: json.encode({
        'pickupDateTime': pickupDateTime,
        'dropoffDateTime': dropoffDateTime,
        'country': country,
      }),
    );

    if (response.statusCode == 201) {
      final List<dynamic> carJson = json.decode(response.body);
      return carJson.map((json) => Car.fromJson(json)).toList();
    } else {
      throw Exception('Failed to search cars: ${response.body}');
    }
  }
}
