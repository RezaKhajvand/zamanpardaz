// pb_hooks/main.pb.js
/// <reference path="../pb_data/types.d.ts" />

routerAdd("POST", "/api/collections/basket/copy/{id}", async (e) => {
  try {
    let basketCollection = $app.findCollectionByNameOrId("basket");
    let basketActivityCollection =
      $app.findCollectionByNameOrId("basketActivity");
    let basketId = e.request.pathValue("id");
    let basket = $app.findRecordById("basket", basketId);
    let records = $app.findRecordsByFilter(
      "basketActivity", // collection
      `basket = '${basketId}'`, // filter
      "created", // sort
      1000 // limit
    );
    // داده‌های بدون متا
    let data = basket.fieldsData();
    delete data.id;
    data.name = data.name + " copy";
    let newBasket = new Record(basketCollection, data);
    $app.save(newBasket);
    for (let i = 0; i < records.length; i++) {
      const element = records[i];
      let data = element.fieldsData();
      delete data.id;
      data.basket = newBasket.id;
      let copyBasketActivity = new Record(basketActivityCollection, data);
      $app.save(copyBasketActivity);
    }
    return e.json(200, { message: "Copied successfully" });
  } catch (err) {
    console.log(err);
    throw new InternalServerError();
  }
});

onRecordsListRequest((e) => {
  const collection = e.collection.name;
  // const rule = e.collection.listRule;
  const auth = e.requestInfo().auth;
  if (
    collection == "basketActivity" ||
    collection == "jalase" ||
    collection == "deviceSetting"
  ) {
    e.next();
  } else {
    if (auth == null) {
      return e.json(403, []);
    } else {
      e.next();
    }
  }
});

onRecordsListRequest((e) => {
  try {
    for (let i = 0; i < e.records.length; i++) {
      const element = e.records[i];
      let records = $app.findRecordsByFilter(
        "jalase",
        `shagerd = '${element.id}'`,
        "",
        10000
      );

      element.set("jalase", records.length);
    }
  } catch (error) {
    console.log("❌ خطا:", error);
  }

  e.next();
}, "shagerd");

onRecordsListRequest((e) => {
  try {
    for (let i = 0; i < e.records.length; i++) {
      const element = e.records[i];
      let records = $app.findRecordsByFilter(
        "basketActivity",
        `basket = '${element.id}'`,
        "",
        10000
      );
      let uniqueDays = new Set();
      for (let r of records) {
        const day = r.get("dayOfWeek");
        if (typeof day === "number") {
          uniqueDays.add(day);
        }
      }
      console.log(uniqueDays.size);
      element.set("dayCount", uniqueDays.size);
    }
  } catch (error) {
    console.log("❌ خطا:", error);
  }

  e.next();
}, "basket");

routerAdd("POST", "/api/collections/jalase/records/{id}", async (e) => {
  // let id = e.request.pathValue("id");
  // try {
  //   let body = e.requestInfo().body;
  //   const phoneNumber = body.phone;
  //   if (!phoneNumber) {
  //     throw new BadRequestError("Phone number is required");
  //   }
  //   const otp = Math.floor(100000 + Math.random() * 900000).toString();
  //   let collection = $app.findCollectionByNameOrId("otp_storage");
  //   let record = new Record(collection);
  //   record.set("phoneNumber", phoneNumber);
  //   record.set("otp", otp);
  //   record.set("localDatetime", new Date().toISOString());
  //   await $app.save(record);
  //   await otpHelper.sendSms(phoneNumber, otp);
  //   console.log("OTP sent successfully");
  //   return e.json(200, { message: "OTP sent successfully" });
  // } catch (err) {
  //   console.log(err);
  //   return e.json(500, { message: "Failed to send OTP" });
  // }
});

routerAdd("POST", "/api/finger-login", (e) => {
  let body = e.requestInfo().body;
  console.log(body.credentialId);
  try {
    let record = e.app.findFirstRecordByData(
      "users",
      "credentialId",
      body.credentialId
    );
    return $apis.recordAuthResponse(e, record);
  } catch (error) {
    throw new BadRequestError("User not found");
  }
});
// =====================================>
// onRecordCreate((e) => {
//   const record = e.record;
//   const STATUS_MAP = {
//     0: "ناموفق",
//     1: "موفق",
//   };
//   try {
//     const status = record?.get("status");
//     const transactionStatus = STATUS_MAP[status] || "نامشخص";
//     console.log(status + transactionStatus);
//     record?.set("transactionStatus", transactionStatus);
//     let recordId = record?.getString("merchant") || "";
//     let merchant = $app.findRecordById("merchants", recordId);
//     let transactionPrice = record?.getInt("transactionPrice");
//     let walletBalance = merchant?.getInt("walletBalance");
//     merchant?.set(
//       "walletBalance",
//       (walletBalance || 0) + (transactionPrice || 0)
//     );
//     e.next();
//     $app.save(merchant);
//   } catch (error) {
//     console.log(`message in onRecordCreateRequest: ${error.message}`, error);
//     throw error;
//   }
// }, "transactions");
// onRecordUpdate((e) => {
//   const record = e.record;
//   const STATUS_MAP = {
//     0: "ناموفق",
//     1: "موفق",
//   };
//   try {
//     const status = record?.get("status");
//     const transactionStatus = STATUS_MAP[status] || "نامشخص";
//     console.log(status + transactionStatus);
//     record?.set("transactionStatus", transactionStatus);
//     let recordId = record?.getString("merchant") || "";
//     let merchant = $app.findRecordById("merchants", recordId);
//     let updatedPrice = record?.getInt("transactionPrice");
//     let createdPrice = record?.original()?.getInt("transactionPrice");
//     let walletBalance = merchant?.getInt("walletBalance");
//     merchant?.set(
//       "walletBalance",
//       (walletBalance || 0) - (createdPrice || 0) + (updatedPrice || 0)
//     );
//     e.next();
//     $app.save(merchant);
//   } catch (error) {
//     console.log(`message in onRecordUpdateRequest: ${error.message}`, error);
//     throw error;
//   }
// }, "transactions");
// onRecordDelete((e) => {
//   const record = e.record;
//   const STATUS_MAP = {
//     0: "ناموفق",
//     1: "موفق",
//   };
//   try {
//     let recordId = record?.getString("merchant") || "";
//     let merchant = $app.findRecordById("merchants", recordId);
//     let transactionPrice = record?.getInt("transactionPrice");
//     let walletBalance = merchant?.getInt("walletBalance");
//     merchant?.set(
//       "walletBalance",
//       (walletBalance || 0) - (transactionPrice || 0)
//     );
//     e.next();
//     $app.save(merchant);
//   } catch (error) {
//     console.log(`message in onRecordUpdateRequest: ${error.message}`, error);
//     throw error;
//   }
// }, "transactions");

// =====================================>
onBatchRequest(async (e) => {
  try {
    console.log("📥 Starting batch request processing");
    const createRequests = e.batch;
    console.log(`📦 Received ${createRequests.length} records in batch`);

    const grouped = {};

    // 1. Group logs by student and date
    console.log("🔹 Step 1: Grouping by shagerd & date");
    for (const element of createRequests) {
      const { shagerd, datetime, verifyMode } = element.body;
      const dt = new Date(datetime);
      const dateKey = dt.toISOString().split("T")[0]; // YYYY-MM-DD

      console.log(
        `➡️ Log: shagerd=${shagerd}, datetime=${dt}, dateKey=${dateKey}`
      );

      if (!grouped[shagerd]) grouped[shagerd] = {};
      if (!grouped[shagerd][dateKey]) grouped[shagerd][dateKey] = [];

      grouped[shagerd][dateKey].push({
        datetime: dt,
        verifyMode: verifyMode || "finger",
      });
    }

    console.log("📊 Grouped data structure:", JSON.stringify(grouped, null, 2));

    const collection = $app.findCollectionByNameOrId("jalase");

    // 2. Process each student/day group
    console.log("🔹 Step 2: Processing each student/day group");
    for (const shagerdId in grouped) {
      console.log(`👤 Processing student: ${shagerdId}`);

      for (const dateKey in grouped[shagerdId]) {
        console.log(`📅 Processing date: ${dateKey}`);
        let logs = grouped[shagerdId][dateKey];
        logs.sort((a, b) => a.datetime - b.datetime);
        console.log("🗂 Sorted logs:", logs);

        // 🔹 Step 2.1: Remove logs with less than 5 minutes gap
        const filteredLogs = [];
        let lastAcceptedTime = null;

        for (const log of logs) {
          if (
            !lastAcceptedTime ||
            log.datetime - lastAcceptedTime >= 5 * 60 * 1000
          ) {
            filteredLogs.push(log);
            lastAcceptedTime = log.datetime;
          } else {
            console.log(
              `⏩ Skipped log at ${log.datetime} (less than 5 min from previous)`
            );
          }
        }

        console.log("🗂 Filtered logs (5 min gap):", filteredLogs);

        if (filteredLogs.length === 0) {
          console.log(
            `⚠️ No valid logs remain for ${shagerdId} on ${dateKey}, skipping...`
          );
          continue;
        }

        const startOfDay = new Date(dateKey + "T00:00:00");
        console.log(
          `🔍 Checking DB for records after ${startOfDay.toISOString()}`
        );

        // 3. Check existing records for that day
        const existing = $app.findRecordsByFilter(
          "jalase",
          `shagerd = "${shagerdId}" && datetime > "${startOfDay.toISOString()}"`
        );

        console.log(
          `📂 Found ${existing.length} existing records for ${shagerdId} on ${dateKey}`
        );

        existing.forEach((rec, i) => {
          console.log(
            `   ➡️ Existing record #${i + 1}:`,
            JSON.stringify(rec, null, 2)
          );
        });

        const hasIn = existing.some((r) => r.getString("type") === "in");
        const hasOut = existing.some((r) => r.getString("type") === "out");

        console.log(`✅ hasIn=${hasIn}, hasOut=${hasOut}`);

        // 4. Decide what to save
        if (!hasIn && !hasOut) {
          if (filteredLogs.length === 1) {
            // فقط ورود ثبت می‌کنیم چون خروج هنوز نداریم
            const firstLog = filteredLogs[0];
            console.log(`🆕 Saving only IN for ${shagerdId} on ${dateKey}`);
            $app.save(
              new Record(collection, {
                shagerd: shagerdId,
                type: "in",
                verifyMode: firstLog.verifyMode,
                datetime: firstLog.datetime,
              })
            );
          } else {
            // ورود و خروج ثبت کن
            const firstLog = filteredLogs[0];
            const lastLog = filteredLogs[filteredLogs.length - 1];
            console.log(`🆕 Saving IN & OUT for ${shagerdId} on ${dateKey}`);
            $app.save(
              new Record(collection, {
                shagerd: shagerdId,
                type: "in",
                verifyMode: firstLog.verifyMode,
                datetime: firstLog.datetime,
              })
            );
            $app.save(
              new Record(collection, {
                shagerd: shagerdId,
                type: "out",
                verifyMode: lastLog.verifyMode,
                datetime: lastLog.datetime,
              })
            );
          }
        } else if (hasIn && !hasOut) {
          const lastLog = filteredLogs[filteredLogs.length - 1];

          // پیدا کردن آخرین رکورد موجود (UTC)
          const lastExisting = existing.reduce((latest, rec) => {
            if (!rec.get("datetime")) return latest; // اگه تاریخ نداشت، ردش کن
            const recTime = new Date(rec.get("datetime")).getTime(); // UTC timestamp
            return !latest || recTime > latest ? recTime : latest;
          }, null);

          if (!lastExisting) {
            console.log(
              `⚠️ No valid existing datetime found, skipping OUT save check.`
            );
          }

          const lastLogTime = new Date(lastLog.datetime).getTime(); // UTC timestamp
          console.log(`🆕 ${lastLogTime} : ${lastExisting}`);

          const diffMinutes = (lastLogTime - lastExisting) / (60 * 1000);
          if (diffMinutes >= 10) {
            console.log(
              `🆕 Saving OUT for ${shagerdId} on ${dateKey} (diff=${diffMinutes} min)`
            );
            $app.save(
              new Record(collection, {
                shagerd: shagerdId,
                type: "out",
                verifyMode: lastLog.verifyMode,
                datetime: lastLog.datetime,
              })
            );
          } else {
            throw new BadRequestError(); // یا میتونی مستقیم ذخیره کنی بستگی به منطق کاری
          }
        } else {
          console.log(
            `⚠️ Records already complete for ${shagerdId} on ${dateKey}`
          );
          throw new BadRequestError();
        }
      }
    }

    console.log("✅ All operations completed successfully");
    return e.json(200, []);
  } catch (error) {
    console.log("❌ Processing error:", error);
    throw new error(error);
  }
});
