class Car {
  final String id;
  final String make;
  final String model;
  final int year;
  final String imageUrl;
  final bool isAvailable;

  Car({
    required this.id,
    required this.make,
    required this.model,
    required this.year,
    required this.imageUrl,
    required this.isAvailable,
  });

  factory Car.fromJson(Map<String, dynamic> json) {
    return Car(
      id: json['id'],
      make: json['make'],
      model: json['model'],
      year: json['year'],
      imageUrl: json['imageUrl'],
      isAvailable: json['isAvailable'],
    );
  }
}
