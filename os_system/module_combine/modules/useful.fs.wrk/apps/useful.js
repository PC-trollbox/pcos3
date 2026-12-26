// =====BEGIN MANIFEST=====
// signer: automaticSigner
// allow: GET_LOCALE, GET_THEME, CSP_OPERATIONS
// =====END MANIFEST=====
(async function() {
	// @pcos-app-mode isolatable
	await availableAPIs.windowTitleSet(await availableAPIs.lookupLocale("USEFUL_PROGRAMS_TITLE"));
	document.body.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
	if (await availableAPIs.isDarkThemed()) document.body.style.color = "white";
	document.body.textContent = "";
	let pageHeader = document.createElement("b");
	let dividePageHeader = document.createElement("hr");
	let page = document.createElement("div");
	document.body.append(pageHeader, dividePageHeader, page);
	async function mainPage() {
		pageHeader.textContent = await availableAPIs.lookupLocale("USEFUL_PROGRAMS_TITLE");
		page.textContent = "";
		let stopwatch = document.createElement("button");
		let timer = document.createElement("button");
		let rng = document.createElement("button");
		let dateutil = document.createElement("button");
		let baseConverter = document.createElement("button");
		
		stopwatch.textContent = await availableAPIs.lookupLocale("SIMPLE_STOPWATCH_SUB");
		timer.textContent = await availableAPIs.lookupLocale("SIMPLE_TIMER_SUB");
		rng.textContent = await availableAPIs.lookupLocale("CRYPTO_RNG");
		dateutil.textContent = await availableAPIs.lookupLocale("COUNTDOWN_SUB");
		baseConverter.textContent = await availableAPIs.lookupLocale("BASE_CONVERTER_SUB");

		stopwatch.onclick = async function() {
			page.textContent = "";
			let backButton = document.createElement("button");
			let pageHeaderText = document.createElement("span");
			let countMs = document.createElement("input");
			let countMsLabel = document.createElement("label");
			let freezeframe = document.createElement("button");
			let remove = document.createElement("button");
			let tick = document.createElement("span");
			let ffAddition = 0, currentFrame = null;

			pageHeader.textContent = "";
			pageHeader.append(backButton, pageHeaderText);

			pageHeaderText.textContent = await availableAPIs.lookupLocale("SIMPLE_STOPWATCH_SUB");
			backButton.textContent = "<-";
			countMsLabel.textContent = await availableAPIs.lookupLocale("COUNT_MILLIS_OPTION");
			freezeframe.textContent = await availableAPIs.lookupLocale("FREEZEFRAME_BTN");
			remove.textContent = await availableAPIs.lookupLocale("REMOVE_BTN");
			countMs.type = "checkbox";
			countMs.id = countMsLabel.htmlFor = "countms";
			backButton.onclick = mainPage;
			remove.disabled = true;

			freezeframe.onclick = function() {
				if (currentFrame !== null) {
					ffAddition += (performance.now() - currentFrame);
					currentFrame = null;
				} else currentFrame = performance.now();
				remove.disabled = false;
			};
			remove.onclick = function() {
				remove.disabled = true;
				ffAddition = 0;
				currentFrame = null;
			};
			
			let int = setInterval(async function() {
				if (!tick.parentElement) return clearInterval(int);
				let currentFrameTime = currentFrame ? (performance.now() - currentFrame) : 0;
				tick.textContent = await availableAPIs.ufTimeInc([ Math.floor(ffAddition + currentFrameTime), false, countMs.checked ]);
			}, 1);
			
			page.append(countMs, countMsLabel, document.createElement("br"), freezeframe, remove, tick);
		}
		
		timer.onclick = async function() {
			page.textContent = "";
			let backButton = document.createElement("button");
			let pageHeaderText = document.createElement("span");
			let freezeframe = document.createElement("button");
			let remove = document.createElement("button");
			let hourTick = document.createElement("input");
			let minuteTick = document.createElement("input");
			let secondTick = document.createElement("input");

			pageHeader.textContent = "";
			pageHeader.append(backButton, pageHeaderText);

			pageHeaderText.textContent = await availableAPIs.lookupLocale("SIMPLE_TIMER_SUB");
			backButton.textContent = "<-";
			freezeframe.textContent = await availableAPIs.lookupLocale("FREEZEFRAME_BTN");
			remove.textContent = await availableAPIs.lookupLocale("REMOVE_BTN");
			hourTick.type = minuteTick.type = secondTick.type = "number";
			hourTick.size = minuteTick.size = secondTick.size = 2;
			hourTick.maxLength = minuteTick.maxLength = secondTick.maxLength = 2;
			hourTick.min = minuteTick.min = secondTick.min = 0;
			minuteTick.max = secondTick.max = 59;
			hourTick.max = 99;
			hourTick.value = 0; minuteTick.value = 4; secondTick.value = 59;
			remove.disabled = true;
			backButton.onclick = mainPage;
			let noTimeAdvancement = true, running = false;

			freezeframe.onclick = function() {
				remove.disabled = false;
				noTimeAdvancement = !noTimeAdvancement;
				hourTick.readOnly = minuteTick.readOnly = secondTick.readOnly = running = true;
			}
			remove.onclick = function() {
				remove.disabled = true;
				noTimeAdvancement = true;
				hourTick.readOnly = minuteTick.readOnly = secondTick.readOnly = running = false;
			};
			
			let int = setInterval(async function() {
				if (!secondTick.parentElement) return clearInterval(int);
				if (!running) return;
				let time = parseInt(hourTick.value) * 3600 + parseInt(minuteTick.value) * 60 + parseInt(secondTick.value);
				if (!noTimeAdvancement) time--;
				if (!isFinite(time) || time < 0) time = 0;
				if (time == 0) remove.click();
				hourTick.value = Math.floor(time / 3600);
				minuteTick.value = Math.floor(time / 60) % 60;
				secondTick.value = time % 60;
			}, 1000);
			
			page.append(freezeframe, remove, document.createElement("br"), hourTick);
			page.insertAdjacentText("beforeend", ":");
			page.append(minuteTick);
			page.insertAdjacentText("beforeend", ":");
			page.append(secondTick);
		}

		rng.onclick = async function() {
			page.textContent = "";
			let backButton = document.createElement("button");
			let pageHeaderText = document.createElement("span");
			let lowerBoundLabel = document.createElement("span");
			let lowerBound = document.createElement("input");
			let upperBoundLabel = document.createElement("span");
			let upperBound = document.createElement("input");
			let batchCountLabel = document.createElement("span");
			let batchCount = document.createElement("input");
			let security = document.createElement("input");
			let securityLabel = document.createElement("label");
			let generate = document.createElement("button");
			let generatorOutput = document.createElement("span");

			pageHeader.textContent = "";
			pageHeader.append(backButton, pageHeaderText);

			pageHeaderText.textContent = await availableAPIs.lookupLocale("CRYPTO_RNG");
			backButton.textContent = "<-";
			lowerBoundLabel.textContent = await availableAPIs.lookupLocale("LOWER_BOUND_FIELD");
			upperBoundLabel.textContent = await availableAPIs.lookupLocale("UPPER_BOUND_FIELD");
			batchCountLabel.textContent = await availableAPIs.lookupLocale("LENGTH_FIELD");
			securityLabel.textContent = await availableAPIs.lookupLocale("SECURE_RNG_OPTION");
			generate.textContent = await availableAPIs.lookupLocale("GENERATE");
			generatorOutput.textContent = await availableAPIs.lookupLocale("EMPTY_STATUSBAR");
			lowerBound.type = upperBound.type = batchCount.type = "number";
			security.type = "checkbox";
			lowerBound.value = batchCount.value = 1;
			upperBound.value = 10;
			security.id = securityLabel.htmlFor = "security";
			let newNum = _ => Math.floor(Math.random() * (upperBound.value - lowerBound.value + 1)) + parseInt(lowerBound.value);
			async function newNumSecure() {
				try {
					let originalBuffer = await availableAPIs.cspOperation({
						cspProvider: "basic",
						operation: "random",
						cspArgument: new Uint32Array(1)
					});
					return originalBuffer % (parseInt(upperBound.value) - parseInt(lowerBound.value) + 1) + parseInt(lowerBound.value);
				} catch {
					return "--";
				}
			}

			backButton.onclick = mainPage;
			generate.onclick = async function() {
				generatorOutput.textContent = "";
				for (let i = 0; i < batchCount.value; i++) {
					generatorOutput.textContent += (security.checked ? (await newNumSecure()) : newNum()) + " ";
				}
			}

			page.append(lowerBoundLabel, lowerBound, document.createElement("br"));
			page.append(upperBoundLabel, upperBound, document.createElement("br"));
			page.append(batchCountLabel, batchCount, document.createElement("br"));
			page.append(security, securityLabel, document.createElement("br"));
			page.append(generate, document.createElement("hr"));
			page.append(generatorOutput);
		}

		dateutil.onclick = async function() {
			page.textContent = "";
			let backButton = document.createElement("button");
			let pageHeaderText = document.createElement("span");
			let inputDay = document.createElement("input");
			let inputMonth = document.createElement("select");
			let inputYear = document.createElement("input");
			let inputTime = document.createElement("input");
			let countMs = document.createElement("input");
			let countMsLabel = document.createElement("label");
			let past = document.createElement("input");
			let pastLabel = document.createElement("label");
			let tick = document.createElement("span");
			let months = [ "(01) Jan", "(02) Feb", "(03) Mar", "(04) Apr", "(05) May", "(06) Jun", "(07) Jul", "(08) Aug", "(09) Sep", "(10) Oct", "(11) Nov", "(12) Dec" ];

			pageHeader.textContent = "";
			pageHeader.append(backButton, pageHeaderText);

			pageHeaderText.textContent = await availableAPIs.lookupLocale("COUNTDOWN_SUB");
			backButton.textContent = "<-";
			countMsLabel.textContent = await availableAPIs.lookupLocale("COUNT_MILLIS_OPTION");
			pastLabel.textContent = await availableAPIs.lookupLocale("PAST_EVENT_BOX");
			inputDay.type = inputMonth.type = inputYear.type = "number";
			countMs.type = past.type = "checkbox";
			inputTime.type = "time";
			inputTime.step = 1;
			countMs.id = countMsLabel.htmlFor = "countms";
			pastLabel.htmlFor = past.id = "past";
			past.disabled = true;

			backButton.onclick = mainPage;
			for (let monthID in months) {
				let monthOption = document.createElement("option");
				monthOption.value = monthID;
				monthOption.innerText = months[monthID];
				inputMonth.appendChild(monthOption);
			}
			let currentDate = new Date();
			inputDay.value = currentDate.getDate();
			inputMonth.value = currentDate.getMonth();
			inputYear.value = currentDate.getFullYear();
			inputTime.value = [ currentDate.getHours(), currentDate.getMinutes(), currentDate.getSeconds() ].map(a => a.toString().padStart(2, "0")).join(":");

			page.append(inputDay, inputMonth, inputYear, inputTime, document.createElement("br"));
			page.append(countMs, countMsLabel, document.createElement("hr"));
			page.append(past, pastLabel, document.createElement("br"), tick);

			let int = setInterval(async function() {
				if (!tick.parentElement) return clearInterval(int);
				let timeElements = inputTime.value.split(":").map(a => parseInt(a));
				let dateNumber = new Date(
					parseInt(inputYear.value), parseInt(inputMonth.value), parseInt(inputDay.value),
					timeElements[0], timeElements[1], timeElements[2]).getTime();
				let currentTime = Date.now();
				past.checked = dateNumber < currentTime;
				tick.textContent = await availableAPIs.ufTimeCon([ Math.abs(dateNumber - currentTime), false, countMs.checked ]);
			}, 1);
		}

		baseConverter.onclick = async function() {
			page.textContent = "";
			let backButton = document.createElement("button");
			let pageHeaderText = document.createElement("span");
			let initialNumberLabel = document.createElement("span");
			let initialNumber = document.createElement("input");
			let initialBaseLabel = document.createElement("span");
			let initialBase = document.createElement("input");
			let convert = document.createElement("button");
			let newBaseLabel = document.createElement("span");
			let newBase = document.createElement("input");
			let newNumberLabel = document.createElement("span");
			let newNumber = document.createElement("input");

			pageHeader.textContent = "";
			pageHeader.append(backButton, pageHeaderText);

			pageHeaderText.textContent = await availableAPIs.lookupLocale("BASE_CONVERTER_SUB");
			backButton.textContent = "<-";
			initialNumberLabel.textContent = newNumberLabel.textContent = await availableAPIs.lookupLocale("NUMBER_INPUT_FIELD");
			initialBaseLabel.textContent = await availableAPIs.lookupLocale("ORIGINAL_BASE_FIELD");
			newBaseLabel.textContent = await availableAPIs.lookupLocale("NEW_BASE_FIELD");
			convert.textContent = await availableAPIs.lookupLocale("CONVERT_BASE_BTN");
			initialBase.type = newBase.type = "number";
			initialBase.min = newBase.min = 2;
			initialBase.max = newBase.max = 36;
			initialNumber.value = 4919;
			initialBase.value = 10;
			newBase.value = 16;
			newNumber.readOnly = true;

			backButton.onclick = mainPage;
			convert.onclick = _ => newNumber.value = parseInt(initialNumber.value, parseInt(initialBase.value)).toString(parseInt(newBase.value));

			page.append(initialNumberLabel, initialNumber, document.createElement("br"));
			page.append(initialBaseLabel, initialBase, document.createElement("hr"));
			page.append(convert, document.createElement("hr"));
			page.append(newBaseLabel, newBase, document.createElement("br"));
			page.append(newNumberLabel, newNumber);
		}
		
		page.append(stopwatch, timer, rng, dateutil, baseConverter);
	}
	mainPage();
})();
addEventListener("signal", async function(e) {
	if (e.detail == 15) await window.availableAPIs.terminate();
}); null;