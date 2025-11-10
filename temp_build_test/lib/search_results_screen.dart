import 'package:car_hire_app/booking_service.dart';
import 'package:car_hire_app/car.dart';
import 'package:flutter/material.dart';

class SearchResultsScreen extends StatefulWidget {
  final List<Car> cars;
  final String pickupLocation;
  final String dropoffLocation;
  final DateTime pickupDateTime;
  final DateTime dropoffDateTime;
  final String country;

  const SearchResultsScreen({
    super.key,
    required this.cars,
    required this.pickupLocation,
    required this.dropoffLocation,
    required this.pickupDateTime,
    required this.dropoffDateTime,
    required this.country,
  });

  @override
  State<SearchResultsScreen> createState() => _SearchResultsScreenState();
}

class _SearchResultsScreenState extends State<SearchResultsScreen> {

  final BookingService _bookingService = BookingService();
  bool _isBooking = false;

  Future<void> _bookCar(String carId) async {
    setState(() {
      _isBooking = true;
    });

    final result = await _bookingService.createBooking(
      carId: carId,
      pickupLocation: widget.pickupLocation,
      dropoffLocation: widget.dropoffLocation,
      pickupDateTime: widget.pickupDateTime.toIso8601String(),
      dropoffDateTime: widget.dropoffDateTime.toIso8601String(),
      country: widget.country,
    );

    if (mounted) {
      setState(() {
        _isBooking = false;
      });

      showDialog(
        context: context,
        builder: (context) => AlertDialog(
          title: Text(result['success'] ? 'Booking Confirmed' : 'Booking Failed'),
          content: Text(result['success']
              ? 'Your car has been successfully booked.'
              : result['error'].toString()),
          actions: [
            TextButton(
              onPressed: () {
                Navigator.of(context).pop(); // Close the dialog
                if (result['success']) {
                  Navigator.of(context).pop(); // Go back to the home screen
                }
              },
              child: const Text('OK'),
            ),
          ],
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: const Text('Available Cars', style: TextStyle(color: Colors.white)),
        backgroundColor: Colors.transparent,
        elevation: 0,
        iconTheme: const IconThemeData(color: Colors.white),
      ),
      body: widget.cars.isEmpty
          ? const Center(
              child: Text(
                'No cars available for the selected criteria.',
                style: TextStyle(color: Colors.white, fontSize: 18),
              ),
            )
          : ListView.builder(
              padding: const EdgeInsets.all(16.0),
              itemCount: widget.cars.length,
              itemBuilder: (context, index) {
                final car = widget.cars[index];
                return Card(
                  color: Colors.grey[900],
                  margin: const EdgeInsets.only(bottom: 16.0),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  clipBehavior: Clip.antiAlias,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Image.network(
                        car.imageUrl,
                        height: 200,
                        width: double.infinity,
                        fit: BoxFit.cover,
                        errorBuilder: (context, error, stackTrace) => Container(
                          height: 200,
                          color: Colors.grey[800],
                          child: const Icon(Icons.image_not_supported, color: Colors.white54, size: 50),
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.all(16.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              '${car.make} ${car.model}',
                              style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.bold),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Year: ${car.year}',
                              style: const TextStyle(color: Colors.white70, fontSize: 14),
                            ),
                          ],
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
                        child: SizedBox(
                          width: double.infinity,
                          child: ElevatedButton(
                            onPressed: _isBooking ? null : () => _bookCar(car.id),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: const Color(0xFF00BFFF),
                            ),
                            child: _isBooking
                                ? const SizedBox(
                                    width: 20,
                                    height: 20,
                                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                                  )
                                : const Text('Book Now', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                          ),
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
    );
  }
}
