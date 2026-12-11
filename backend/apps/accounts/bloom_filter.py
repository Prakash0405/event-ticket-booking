import hashlib
import redis

from django.conf import settings


class UsernameBloomFilter:
    def __init__(self):
        self.redis_client = redis.Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            db=0,
            decode_responses=False
        )

        self.bitmap_key = "username_bloom_filter"
        self.bit_size = 1_000_000
        self.hash_count = 3

    def _get_positions(self, username):
        positions = []

        for seed in range(self.hash_count):
            value = f"{seed}:{username}".encode("utf-8")

            hash_value = hashlib.sha256(value).hexdigest()

            position = int(hash_value, 16) % self.bit_size

            positions.append(position)

        return positions

    def add(self, username):
        positions = self._get_positions(username)

        for position in positions:
            self.redis_client.setbit(self.bitmap_key,position,1)

    def might_exist(self, username):
        positions = self._get_positions(username)

        for position in positions:
            if self.redis_client.getbit(self.bitmap_key,position) == 0:
                return False

        return True

    
    def load_existing_usernames(self):
        from django.contrib.auth import get_user_model

        User = get_user_model()

        usernames = User.objects.values_list("username", flat=True)

        for username in usernames:
            self.add(username)


        return True
