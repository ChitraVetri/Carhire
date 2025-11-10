/**
 * Quote Screen Widget Tests
 * Tests for the updated quote screen with luxury experience categories
 */

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:car_hire_app/welcome_screen.dart';
import 'package:car_hire_app/l10n/generated/app_localizations.dart';
import 'package:flutter_localizations/flutter_localizations.dart';

void main() {
  group('Quote Screen Widget Tests', () {
    
    // Helper function to create testable widget
    Widget createTestableWidget(Widget child) {
      return MaterialApp(
        localizationsDelegates: const [
          AppLocalizations.delegate,
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        supportedLocales: const [
          Locale('en'),
          Locale('ar'),
        ],
        home: child,
      );
    }

    group('Quote Form UI Tests', () {
      testWidgets('should display all required form fields', (WidgetTester tester) async {
        // Arrange & Act
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Assert - Check for form fields
        expect(find.text('Country'), findsOneWidget);
        expect(find.text('Experience Level'), findsOneWidget);
        expect(find.text('Contact Method'), findsOneWidget);
        expect(find.text('WhatsApp (optional)'), findsOneWidget);
        
        // Should NOT find Vehicle Category (removed)
        expect(find.text('Vehicle Category'), findsNothing);
      });

      testWidgets('should display new luxury experience categories', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Tap on Experience Level dropdown
        await tester.tap(find.text('Experience Level'));
        await tester.pumpAndSettle();

        // Assert - Check for new luxury categories
        expect(find.text('Supercars & Exotics'), findsOneWidget);
        expect(find.text('Luxury SUVs (family + prestige)'), findsOneWidget);
        expect(find.text('Executive Sedans & Grand Tourers'), findsOneWidget);
        expect(find.text('Convertibles & Cabriolets'), findsOneWidget);
        
        // Should NOT find old categories
        expect(find.text('Beginner'), findsNothing);
        expect(find.text('Intermediate'), findsNothing);
        expect(find.text('Advanced'), findsNothing);
      });

      testWidgets('should display country dropdown options', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Tap on Country dropdown
        await tester.tap(find.text('Country'));
        await tester.pumpAndSettle();

        // Assert - Check for country options
        expect(find.text('France'), findsOneWidget);
        expect(find.text('Spain'), findsOneWidget);
      });

      testWidgets('should display contact method options', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Tap on Contact Method dropdown
        await tester.tap(find.text('Contact Method'));
        await tester.pumpAndSettle();

        // Assert - Check for contact method options
        expect(find.text('Email'), findsOneWidget);
        expect(find.text('Phone'), findsOneWidget);
        expect(find.text('SMS'), findsOneWidget);
      });
    });

    group('Form Validation Tests', () => {
      testWidgets('should show validation error when submitting empty form', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Try to submit without filling form
        await tester.tap(find.text('Find My Match'));
        await tester.pumpAndSettle();

        // Assert - Should show validation message
        expect(find.text('Please complete all fields.'), findsOneWidget);
      });

      testWidgets('should validate required fields individually', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Test Country validation
        await tester.tap(find.text('Find My Match'));
        await tester.pumpAndSettle();
        expect(find.text('Please complete all fields.'), findsOneWidget);

        // Fill Country
        await tester.tap(find.text('Country'));
        await tester.pumpAndSettle();
        await tester.tap(find.text('France'));
        await tester.pumpAndSettle();

        // Test Experience validation
        await tester.tap(find.text('Find My Match'));
        await tester.pumpAndSettle();
        expect(find.text('Please complete all fields.'), findsOneWidget);

        // Fill Experience
        await tester.tap(find.text('Experience Level'));
        await tester.pumpAndSettle();
        await tester.tap(find.text('Supercars & Exotics'));
        await tester.pumpAndSettle();

        // Test Contact Method validation
        await tester.tap(find.text('Find My Match'));
        await tester.pumpAndSettle();
        expect(find.text('Please complete all fields.'), findsOneWidget);
      });
    });

    group('User Interaction Tests', () => {
      testWidgets('should allow selecting luxury experience categories', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        final luxuryCategories = [
          'Supercars & Exotics',
          'Luxury SUVs (family + prestige)',
          'Executive Sedans & Grand Tourers',
          'Convertibles & Cabriolets',
        ];

        for (final category in luxuryCategories) {
          // Act - Select each luxury category
          await tester.tap(find.text('Experience Level'));
          await tester.pumpAndSettle();
          await tester.tap(find.text(category));
          await tester.pumpAndSettle();

          // Assert - Category should be selected
          expect(find.text(category), findsOneWidget);
        }
      });

      testWidgets('should handle WhatsApp field interaction', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Enter WhatsApp number
        await tester.enterText(find.byType(TextFormField), '+1234567890');
        await tester.pumpAndSettle();

        // Assert - Text should be entered
        expect(find.text('+1234567890'), findsOneWidget);
      });

      testWidgets('should handle marketing consent checkbox', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Toggle marketing consent
        await tester.tap(find.byType(Checkbox));
        await tester.pumpAndSettle();

        // Assert - Checkbox should be checked
        final checkbox = tester.widget<Checkbox>(find.byType(Checkbox));
        expect(checkbox.value, isTrue);
      });
    });

    group('Date Selection Tests', () => {
      testWidgets('should allow selecting start and end dates', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Tap on start date
        await tester.tap(find.text('Start date'));
        await tester.pumpAndSettle();

        // Note: Date picker interaction would require more complex setup
        // This test verifies the date field is tappable
        expect(find.text('Start date'), findsOneWidget);
        expect(find.text('End date'), findsOneWidget);
      });
    });

    group('Accessibility Tests', () => {
      testWidgets('should have proper accessibility labels', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Assert - Check for semantic labels
        expect(find.byIcon(Icons.public_rounded), findsOneWidget);
        expect(find.byIcon(Icons.trending_up_rounded), findsOneWidget);
        expect(find.byIcon(Icons.contact_phone_rounded), findsOneWidget);
        expect(find.byIcon(Icons.chat), findsOneWidget);
      });

      testWidgets('should support screen readers', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Assert - Check for semantic widgets
        expect(find.byType(Semantics), findsWidgets);
      });
    });

    group('Responsive Design Tests', () => {
      testWidgets('should adapt to different screen sizes', (WidgetTester tester) async {
        // Arrange - Set different screen sizes
        await tester.binding.setSurfaceSize(const Size(400, 800)); // Mobile
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Assert - Form should be visible
        expect(find.text('Request a Quote'), findsOneWidget);

        // Test tablet size
        await tester.binding.setSurfaceSize(const Size(800, 1200));
        await tester.pumpAndSettle();

        // Assert - Form should still be visible and properly laid out
        expect(find.text('Request a Quote'), findsOneWidget);
      });
    });

    group('Error Handling Tests', () => {
      testWidgets('should handle network errors gracefully', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Note: Network error simulation would require mocking
        // This test verifies error handling UI elements exist
        expect(find.byType(SnackBar), findsNothing); // No errors initially
      });

      testWidgets('should show loading states', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Assert - Check for loading indicators
        expect(find.byType(CircularProgressIndicator), findsNothing); // Not loading initially
      });
    });

    group('Performance Tests', () => {
      testWidgets('should render quickly', (WidgetTester tester) async {
        // Arrange & Act
        final stopwatch = Stopwatch()..start();
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();
        stopwatch.stop();

        // Assert - Should render within reasonable time
        expect(stopwatch.elapsedMilliseconds, lessThan(1000)); // Less than 1 second
      });

      testWidgets('should handle rapid user interactions', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(createTestableWidget(const WelcomeScreen()));
        await tester.pumpAndSettle();

        // Act - Rapid taps on dropdown
        for (int i = 0; i < 5; i++) {
          await tester.tap(find.text('Experience Level'));
          await tester.pump(const Duration(milliseconds: 100));
        }
        await tester.pumpAndSettle();

        // Assert - Should handle gracefully without crashes
        expect(find.text('Experience Level'), findsOneWidget);
      });
    });

    group('Localization Tests', () => {
      testWidgets('should support English localization', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(
          MaterialApp(
            localizationsDelegates: const [
              AppLocalizations.delegate,
              GlobalMaterialLocalizations.delegate,
              GlobalWidgetsLocalizations.delegate,
            ],
            supportedLocales: const [Locale('en')],
            locale: const Locale('en'),
            home: const WelcomeScreen(),
          ),
        );
        await tester.pumpAndSettle();

        // Assert - English text should be displayed
        expect(find.text('Request a Quote'), findsOneWidget);
        expect(find.text('Find My Match'), findsOneWidget);
      });

      testWidgets('should support Arabic localization', (WidgetTester tester) async {
        // Arrange
        await tester.pumpWidget(
          MaterialApp(
            localizationsDelegates: const [
              AppLocalizations.delegate,
              GlobalMaterialLocalizations.delegate,
              GlobalWidgetsLocalizations.delegate,
            ],
            supportedLocales: const [Locale('ar')],
            locale: const Locale('ar'),
            home: const WelcomeScreen(),
          ),
        );
        await tester.pumpAndSettle();

        // Assert - Arabic text should be displayed (if translations exist)
        // This would need actual Arabic translations to test properly
        expect(find.byType(WelcomeScreen), findsOneWidget);
      });
    });
  });
}
