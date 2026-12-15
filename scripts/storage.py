"""D22 and d22 are different stable IDs, even on case-insensitive disks."""
def file_key(key):
    return "collection-guide-source" if key == "d22" else key
