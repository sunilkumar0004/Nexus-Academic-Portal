import sys
import json
import traceback
from ums import User

def fetch_data(reg_no, password):
    try:
        user = User(reg_no, password)
        
        profile = user.user_profile()
        cgpa_info = user.grades()
        
        data = {
            "success": True,
            "profile": profile,
            "grades": cgpa_info
        }
        print(json.dumps(data))
        with open("ums_log.txt", "w") as f:
            f.write(json.dumps(data))
    except Exception as e:
        err = {"success": False, "error": str(e), "trace": traceback.format_exc()}
        print(json.dumps(err))
        with open("ums_log.txt", "w") as f:
            f.write(json.dumps(err))

if __name__ == "__main__":
    if len(sys.argv) == 3:
        fetch_data(sys.argv[1], sys.argv[2])
    else:
        print(json.dumps({"success": False, "error": "Missing arguments"}))
