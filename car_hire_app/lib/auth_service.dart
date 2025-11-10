import 'dart:convert';
import 'dart:io';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;
import 'package:http_parser/http_parser.dart';

class AuthService {
  // Using SharedPreferences instead of FlutterSecureStorage for Windows compatibility
  // IMPORTANT: Replace this with your actual API Gateway URL
    // This should be your computer's IP address on the local network
  // Or use 10.0.2.2 for the Android emulator
  late final String _baseUrl;
  late final String _authBaseUrl;
  late final String _uploadsBaseUrl;

  AuthService() {
    _baseUrl = dotenv.env['API_URL'] ?? 'http://localhost:3000';
    _authBaseUrl = '$_baseUrl/auth';
    _uploadsBaseUrl = '$_baseUrl/uploads';
  }

  String getBaseUrl() {
    return _baseUrl;
  }

  String get authBaseUrl => _authBaseUrl;

  String get uploadsBaseUrl => _uploadsBaseUrl;

  String get baseUrl => _baseUrl;

  Future<Map<String, dynamic>> login(String email, String password) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/auth/login'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({'email': email, 'password': password}),
      );

      if (response.statusCode == 201) { // Login returns 201 Created
        final data = json.decode(response.body);
        if (data['access_token'] != null) {
          final prefs = await SharedPreferences.getInstance();
          await prefs.setString('access_token', data['access_token']);
          return {'success': true};
        }
        return {'success': false, 'error': 'Token not found in response'};
      } else {
        // Capture error message from the API response
        final error = json.decode(response.body);
        return {'success': false, 'error': error['message'] ?? 'An unknown error occurred'};
      }
    } catch (e) {
      // Handle network or other exceptions
      return {'success': false, 'error': 'Could not connect to the server. Please try again later.'};
    }
  }

  Future<Map<String, dynamic>> register(String fullName, String email, String password) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/auth/register'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({'fullName': fullName, 'email': email, 'password': password}),
      );

      if (response.statusCode == 201) { // Register returns 201 Created
        return {'success': true};
      } else {
        final error = json.decode(response.body);
        return {'success': false, 'error': error['message'] ?? 'An unknown error occurred'};
      }
    } catch (e) {
      return {'success': false, 'error': 'Could not connect to the server. Please try again later.'};
    }
  }

  Future<String?> getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('access_token');
  }

  Future<void> logout() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('access_token');
  }

  Future<bool> isAuthenticated() async {
    final token = await getToken();
    if (token == null) return false;

    try {
      final resp = await http.get(
        Uri.parse('$_baseUrl/auth/profile'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
      );
      if (resp.statusCode == 200) return true;
      if (resp.statusCode == 401 || resp.statusCode == 403) {
        // Token invalid or expired; clear it
        await logout();
        return false;
      }
      // For other server responses (e.g., 5xx), assume temporarily authenticated
      return true;
    } catch (_) {
      // Network issue: optimistically treat as authenticated if token exists
      return true;
    }
  }

  Future<Map<String, dynamic>> getProfile() async {
    final token = await getToken();
    if (token == null) {
      return {'success': false, 'error': 'Not authenticated'};
    }

    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/auth/profile'),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer $token',
        },
      );

      if (response.statusCode == 200) {
        return {'success': true, 'data': json.decode(response.body)};
      } else {
        return {'success': false, 'error': 'Failed to load profile: ${response.body}'};
      }
    } catch (e) {
      return {'success': false, 'error': e.toString()};
    }
  }

  Future<Map<String, dynamic>> updateProfile(Map<String, dynamic> profileData) async {
    final token = await getToken();
    if (token == null) {
      return {'success': false, 'error': 'Not authenticated'};
    }

    final body = Map<String, dynamic>.from(profileData);

    final response = await http.patch(
      Uri.parse('$_baseUrl/auth/profile'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: json.encode(body),
    );

    if (response.statusCode == 200) {
      return {'success': true, 'data': json.decode(response.body)};
    } else {
      final error = json.decode(response.body);
      return {'success': false, 'error': error['message'] ?? 'Failed to update profile'};
    }
  }

  Future<Map<String, dynamic>> changePassword(String currentPassword, String newPassword) async {
    final token = await getToken();
    if (token == null) {
      return {'success': false, 'error': 'Not authenticated'};
    }

    final response = await http.post(
      Uri.parse('$_baseUrl/auth/change-password'),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer $token',
      },
      body: json.encode({
        'currentPassword': currentPassword,
        'newPassword': newPassword,
      }),
    );

    if (response.statusCode == 201) {
      return {'success': true};
    } else {
      final error = json.decode(response.body);
      return {'success': false, 'error': error['message'] ?? 'Failed to change password'};
    }
  }

  Future<Map<String, dynamic>> uploadProfilePicture(File imageFile) async {
    final token = await getToken();
    if (token == null) {
      return {'success': false, 'error': 'Not authenticated'};
    }

    final request = http.MultipartRequest(
      'POST',
      Uri.parse('$_baseUrl/uploads/profile-picture'),
    );
    request.headers['Authorization'] = 'Bearer $token';
    request.files.add(
      await http.MultipartFile.fromPath(
        'file',
        imageFile.path,
        contentType: MediaType('image', 'jpeg'), // Adjust content type as needed
      ),
    );

    try {
      final response = await request.send();
      if (response.statusCode == 201) {
        final responseData = await response.stream.bytesToString();
        return {'success': true, 'data': json.decode(responseData)};
      } else {
        final responseData = await response.stream.bytesToString();
        final error = json.decode(responseData);
        return {'success': false, 'error': error['message'] ?? 'Failed to upload image'};
      }
    } catch (e) {
      return {'success': false, 'error': e.toString()};
    }
  }
}
