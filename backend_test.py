import requests
import sys
import json
from datetime import datetime

class PetConnectAPITester:
    def __init__(self, base_url="https://petmatch-17.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.pet_owner_token = None
        self.caregiver_token = None
        self.pet_owner_user = None
        self.caregiver_user = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json().get('detail', '')
                    if error_detail:
                        error_msg += f" - {error_detail}"
                except:
                    pass
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_pet_owner_registration(self):
        """Test pet owner registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        data = {
            "full_name": f"Test Pet Owner {timestamp}",
            "email": f"petowner{timestamp}@test.com",
            "password": "TestPass123!",
            "phone": "9876543210",
            "location": "Mumbai",
            "area": "Bandra",
            "pincode": "400050",
            "pet_types": ["Dog", "Cat"],
            "number_of_pets": 2,
            "preferred_services": ["Dog Walking", "Pet Sitting (Day)"]
        }
        
        success, response = self.run_test(
            "Pet Owner Registration",
            "POST",
            "auth/register/pet-owner",
            200,
            data
        )
        
        if success and 'access_token' in response:
            self.pet_owner_token = response['access_token']
            self.pet_owner_user = response['user']
            return True
        return False

    def test_caregiver_registration(self):
        """Test caregiver registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        data = {
            "full_name": f"Test Caregiver {timestamp}",
            "email": f"caregiver{timestamp}@test.com",
            "password": "TestPass123!",
            "phone": "9876543211",
            "location": "Mumbai",
            "service_radius": "5km",
            "experience_years": 3,
            "services_offered": ["Dog Walking", "Pet Sitting (Day)", "Feeding & Watering"],
            "availability_days": ["Monday", "Tuesday", "Wednesday"],
            "availability_time_slots": ["Morning", "Evening"],
            "certifications": "Pet First Aid Certified"
        }
        
        success, response = self.run_test(
            "Pet Caregiver Registration",
            "POST",
            "auth/register/pet-caregiver",
            200,
            data
        )
        
        if success and 'access_token' in response:
            self.caregiver_token = response['access_token']
            self.caregiver_user = response['user']
            return True
        return False

    def test_login(self):
        """Test login functionality"""
        if not self.pet_owner_user:
            return False
            
        data = {
            "email": self.pet_owner_user['email'],
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data
        )
        return success

    def test_get_me(self):
        """Test get current user"""
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200,
            token=self.pet_owner_token
        )
        return success

    def test_get_caregivers(self):
        """Test get caregivers list"""
        success, response = self.run_test(
            "Get Caregivers List",
            "GET",
            "pet-caregivers",
            200,
            token=self.pet_owner_token
        )
        return success

    def test_get_caregiver_profile(self):
        """Test get specific caregiver profile"""
        if not self.caregiver_user:
            return False
            
        success, response = self.run_test(
            "Get Caregiver Profile",
            "GET",
            f"pet-caregivers/{self.caregiver_user['id']}",
            200,
            token=self.pet_owner_token
        )
        return success

    def test_create_engagement(self):
        """Test creating engagement request"""
        if not self.caregiver_user:
            return False
            
        data = {
            "caregiver_id": self.caregiver_user['id'],
            "services": ["Dog Walking"],
            "notes": "Test engagement request"
        }
        
        success, response = self.run_test(
            "Create Engagement Request",
            "POST",
            "engagements",
            200,
            data,
            token=self.pet_owner_token
        )
        
        if success:
            self.engagement_id = response.get('engagement', {}).get('id')
            return True
        return False

    def test_get_engagements(self):
        """Test getting engagements"""
        success, response = self.run_test(
            "Get Engagements (Pet Owner)",
            "GET",
            "engagements",
            200,
            token=self.pet_owner_token
        )
        
        if success:
            # Also test caregiver view
            success2, response2 = self.run_test(
                "Get Engagements (Caregiver)",
                "GET",
                "engagements",
                200,
                token=self.caregiver_token
            )
            return success and success2
        return False

    def test_accept_engagement(self):
        """Test accepting engagement"""
        if not hasattr(self, 'engagement_id') or not self.engagement_id:
            return False
            
        data = {"status": "accepted"}
        
        success, response = self.run_test(
            "Accept Engagement",
            "PUT",
            f"engagements/{self.engagement_id}",
            200,
            data,
            token=self.caregiver_token
        )
        return success

    def test_free_plan_limit(self):
        """Test free plan engagement limit"""
        if not self.caregiver_user:
            return False
            
        # Create second engagement to test limit
        data = {
            "caregiver_id": self.caregiver_user['id'],
            "services": ["Pet Sitting (Day)"],
            "notes": "Second engagement to test limit"
        }
        
        success, response = self.run_test(
            "Create Second Engagement",
            "POST",
            "engagements",
            200,
            data,
            token=self.pet_owner_token
        )
        
        if success:
            # Try to create third engagement (should fail for free plan)
            data = {
                "caregiver_id": self.caregiver_user['id'],
                "services": ["Feeding & Watering"],
                "notes": "Third engagement - should fail"
            }
            
            success_limit, response_limit = self.run_test(
                "Test Free Plan Limit (Should Fail)",
                "POST",
                "engagements",
                402,  # Payment required
                data,
                token=self.pet_owner_token
            )
            return success_limit
        return False

    def test_payment_endpoints(self):
        """Test payment related endpoints"""
        # Test create payment order
        data = {
            "amount": 99900,  # ₹999 in paise
            "plan_type": "paid"
        }
        
        # This might fail if Razorpay is not properly configured, but we'll test the endpoint
        success, response = self.run_test(
            "Create Payment Order",
            "POST",
            "payment/create-order",
            503,  # Service unavailable if Razorpay not configured
            data,
            token=self.pet_owner_token
        )
        
        # Test get payment status
        success2, response2 = self.run_test(
            "Get Payment Status",
            "GET",
            "payment/status",
            200,
            token=self.pet_owner_token
        )
        
        return success and success2

    def test_search_filters(self):
        """Test search with filters"""
        # Test service filter
        success1, response1 = self.run_test(
            "Search Caregivers by Service",
            "GET",
            "pet-caregivers?service=Dog Walking",
            200,
            token=self.pet_owner_token
        )
        
        # Test location filter
        success2, response2 = self.run_test(
            "Search Caregivers by Location",
            "GET",
            "pet-caregivers?location=Mumbai",
            200,
            token=self.pet_owner_token
        )
        
        return success1 and success2

    def run_all_tests(self):
        """Run all backend tests"""
        print("🚀 Starting PetConnect Backend API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test registration and authentication
        if not self.test_pet_owner_registration():
            print("❌ Pet Owner registration failed - stopping tests")
            return False
            
        if not self.test_caregiver_registration():
            print("❌ Caregiver registration failed - stopping tests")
            return False
            
        # Test authentication
        self.test_login()
        self.test_get_me()
        
        # Test caregiver endpoints
        self.test_get_caregivers()
        self.test_get_caregiver_profile()
        self.test_search_filters()
        
        # Test engagement system
        self.test_create_engagement()
        self.test_get_engagements()
        self.test_accept_engagement()
        self.test_free_plan_limit()
        
        # Test payment system
        self.test_payment_endpoints()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        # Print failed tests
        failed_tests = [t for t in self.test_results if not t['success']]
        if failed_tests:
            print(f"\n❌ Failed Tests ({len(failed_tests)}):")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = PetConnectAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())