function setupTokens() {
	// @pcos-app-mode native
	modules.tokens = {
		generate: async function() {
			let rng = crypto.getRandomValues(new Uint8Array(64));
			let token = Array.from(rng).map(x => x.toString(16).padStart(2, "0")).join("");
			this._tokens[token] = { privileges: [], user: "nobody", groups: [] };
			return token;
		},
		revoke: async function(token) {
			delete this._tokens[token];
		},
		setPrivileges: async function(token, privileges) {
			this._tokens[token].privileges = privileges;
		},
		addPrivilege: async function(token, privilege) {
			this._tokens[token].privileges.push(privilege);
		},
		addPrivileges: async function(token, privileges) {
			this._tokens[token].privileges.push(...privileges);
		},
		removePrivilege: async function(token, privilege) {
			this._tokens[token].privileges = this._tokens[token].privileges.filter(x => x != privilege);
		},
		removePrivileges: async function(token, privileges) {
			this._tokens[token].privileges = this._tokens[token].privileges.filter(x => !privileges.includes(x));
		},
		userInitialize: async function(token, user) {
			this._tokens[token].user = user;
			this._tokens[token].groups = (await modules.users.getUserInfo(user, token)).groups || [];
			this._tokens[token].privileges = ["VPRIVILEGE_UI", "VPRIVILEGE_CONNECTION", "VPRIVILEGE_FS_READ", "VPRIVILEGE_FS_WRITE", "VPRIVILEGE_TASKS", "VPRIVILEGE_DATA"];
			if (user == "root") this._tokens[token].privileges.push("VPRIVILEGE_BYPASS", "VPRIVILEGE_GLOBAL_NET", "VPRIVILEGE_DISK_LOWLEVEL", "VPRIVILEGE_NET_LOWLEVEL", "VPRIVILEGE_CODE_LOWLEVEL", "VPRIVILEGE_SENSITIVE_DATA", "VPRIVILEGE_GLOBAL_ACTIONS");
			if ((await modules.users.getUserInfo(user, token)).blankPrivileges) this._tokens[token].privileges = [];
			this._tokens[token].privileges.push(...((await modules.users.getUserInfo(user, token)).additionalPrivilegeSet || []));
			this._tokens[token].privileges = Array.from(new Set(this._tokens[token].privileges));
			for (let className in modules.tokens.classification)
				if (this._tokens[token].privileges.includes(className)) {
					this._tokens[token].privileges.splice(this._tokens[token].privileges.indexOf(className), 1);
					this._tokens[token].privileges.push(...modules.tokens.classification[className]);
				}
			this._tokens[token].privileges = Array.from(new Set(this._tokens[token].privileges));
		},
		halfInitialize: async function(token, user) {
			this._tokens[token].user = user;
			this._tokens[token].groups = (await modules.users.getUserInfo(user, token)).groups || [];
		},
		info: async function(token) {
			return this._tokens[token];
		},
		validate: async function(token, criteria) {
			if (!this._tokens.hasOwnProperty(token)) return false;
			if (criteria.user && this._tokens[token].user != criteria.user) return false;
			if (criteria.group && !this._tokens[token].groups.includes(criteria.group)) return false;
			if (criteria.privilege && !this._tokens[token].privileges.includes(criteria.privilege)) return false;
			return true;
		},
		fork: async function(token) {
			let rng = crypto.getRandomValues(new Uint8Array(64));
			let newToken = Array.from(rng).map(x => x.toString(16).padStart(2, "0")).join("");
			this._tokens[newToken] = JSON.parse(JSON.stringify(this._tokens[token]));
			return newToken;  
		},
		classification: {
			"VPRIVILEGE_UI": [ "GRAB_ATTENTION", "LOGOUT", "LULL_SYSTEM" ],
			"VPRIVILEGE_CONNECTION": [
				"FETCH_SEND", "WEBSOCKETS_OPEN", "WEBSOCKETS_LISTEN", "WEBSOCKETS_SEND", "WEBSOCKET_SET_PERMISSIONS", "WEBSOCKET_INFO",
				"PCOS_NETWORK_PING", "CONNLESS_LISTEN", "CONNLESS_SEND", "CONNFUL_CONNECT", "CONNFUL_DISCONNECT", "CONNFUL_READ", "CONNFUL_WRITE",
				"CONNFUL_LISTEN", "CONNFUL_ADDRESS_GET", "CONNFUL_IDENTITY_GET", "RESOLVE_NAME",
				"GET_SERVER_URL", "GET_NETWORK_ADDRESS", "GET_HOSTNAME", "GET_UPDATE_SERVICE", "CSP_OPERATIONS"
			],
			"VPRIVILEGE_FS_READ": [ "FS_READ", "FS_LIST_PARTITIONS" ],
			"VPRIVILEGE_FS_WRITE": [ "FS_WRITE", "FS_REMOVE", "FS_CHANGE_PERMISSION" ],
			"VPRIVILEGE_TASKS": [
				"IPC_CREATE_PIPE", "IPC_LISTEN_PIPE", "IPC_SEND_PIPE", "IPC_CHANGE_PERMISSION",
				"START_TASK", "LIST_TASKS", "SIGNAL_TASK", "START_BACKGROUND_TASK", "CLI_MODIFICATIONS",
				"ELEVATE_PRIVILEGES", "MANAGE_TOKENS", "ELEVATE_PRIVILEGES_EZ"
			],
			"VPRIVILEGE_DATA": [
				"GET_THEME", "GET_LOCALE", "GET_BUILD", "GET_BOOT_MODE", "GET_SCREEN_INFO", "GET_BATTERY_STATUS", "GET_ROOT_KEY", "GET_FILESYSTEMS",
				"IDENTIFY_SYSTEM", "SYSTEM_UPTIME", "GET_USER_INFO", "SET_SECURITY_CHECKS"
			],
			"VPRIVILEGE_BYPASS": ["FS_BYPASS_PERMISSIONS", "IPC_BYPASS_PERMISSIONS", "TASK_BYPASS_PERMISSIONS", "WEBSOCKET_BYPASS_PERMISSIONS" ],
			"VPRIVILEGE_GLOBAL_NET": [ "CONNLESS_LISTEN_GLOBAL", "CONNFUL_LISTEN_GLOBAL", "RELOAD_NETWORK_CONFIG" ],
			"VPRIVILEGE_DISK_LOWLEVEL": [
				"LLDISK_INIT_PARTITIONS", "LLDISK_READ", "LLDISK_LIST_PARTITIONS", "LLDISK_WRITE", "LLDISK_REMOVE",
				"LLDISK_IDB_READ", "LLDISK_IDB_LIST", "LLDISK_IDB_WRITE", "LLDISK_IDB_REMOVE", "LLDISK_IDB_SYNC"
			],
			"VPRIVILEGE_NET_LOWLEVEL": [ "NETWORK_RAW_WRITE", "NETWORK_RAW_READ" ],
			"VPRIVILEGE_CODE_LOWLEVEL": [ "RUN_KLVL_CODE", "SET_FIRMWARE" ],
			"VPRIVILEGE_SENSITIVE_DATA": [ "GET_USER_LIST", "SET_USER_INFO", "USER_INFO_OTHERS", "SENSITIVE_USER_INFO_OTHERS", "IDENTIFY_SYSTEM_SENSITIVE" ],
			"VPRIVILEGE_GLOBAL_ACTIONS": [
				"FS_UNMOUNT", "FS_MOUNT", "SET_DEFAULT_SYSTEM", "SYSTEM_STABILITY", "SYSTEM_SHUTDOWN",
				"SWITCH_USERS_AUTOMATICALLY", "LOGOUT_OTHERS", "LULL_SYSTEM_FORCE"
			]
		},
		_tokens: {}
	}
}
setupTokens();