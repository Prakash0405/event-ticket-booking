
from django.core.management.base import BaseCommand

from apps.accounts.bloom_filter import UsernameBloomFilter


class Command(BaseCommand):
    help = "Rebuild the username Bloom Filter using existing database users."

    def handle(self, *args, **options):
        bloom = UsernameBloomFilter()

        # Clear old Bloom Filter data before rebuilding.
        bloom.redis_client.delete(bloom.bitmap_key)

        # Load all existing usernames from the database.
        bloom.load_existing_usernames()

        self.stdout.write(
            self.style.SUCCESS(
                "Username Bloom Filter rebuilt successfully."
            )
        )
