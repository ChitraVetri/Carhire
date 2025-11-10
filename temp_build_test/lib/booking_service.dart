import 'dart:convert';
import 'package:car_hire_app/auth_service.dart';
import 'package:http/http.dart' as http;

class BookingService {
  final String _baseUrl = 'http://localhost:3000'; // Base URL for the API
  final AuthService _authService = AuthService();

  Future<Map<String, dynamic>> createBooking({
    required String carId,
    required String pickupLocation,
    required String dropoffLocation,
    required String pickupDateTime,
    required String dropoffDateTime,
    required String country,
  }) async {
    final token = await _authService.getToken();
    if (token == null) {
      return {'success': false, 'error': 'Not authenticated'};
    }

    final response = await http.post(
      Uri.parse('$_baseUrl/bookings'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: json.encode({
        'carId': carId,
        'pickupLocation': pickupLocation,
        'dropoffLocation': dropoffLocation,
        'pickupDateTime': pickupDateTime,
        'dropoffDateTime': dropoffDateTime,
        'country': country,
      }),
    );

    if (response.statusCode == 201) {
      return {'success': true, 'data': json.decode(response.body)};
    } else {
      final error = json.decode(response.body);
      return {'success': false, 'error': error['message'] ?? 'Failed to create booking'};
    }
  }
}
