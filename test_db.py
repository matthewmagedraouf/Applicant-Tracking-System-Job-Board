#!/usr/bin/env python
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'leanon_hub.settings')
django.setup()

from django.db import connection

try:
    with connection.cursor() as cursor:
        cursor.execute("SELECT VERSION()")
        version = cursor.fetchone()
        print("MySQL Connection Successful!")
        print(f"Database: {connection.settings_dict['NAME']}")
        print(f"MySQL Version: {version[0]}")
        print(f"Host: {connection.settings_dict['HOST']}:{connection.settings_dict['PORT']}")
except Exception as e:
    print(f"Database Connection Failed: {e}")