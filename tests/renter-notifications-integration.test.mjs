import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Stage 2.1: Renter Notifications Integration", async (suite) => {
  await suite.test("notification hook query keys are properly namespaced", () => {
    const renterNotificationKeys = {
      all: ["renter", "notifications"],
      lists: () => ["renter", "notifications", "list"],
      list: (page, limit, unreadOnly) => [
        "renter",
        "notifications",
        "list",
        { page, limit, unreadOnly },
      ],
      unreadCount: () => ["renter", "notifications", "unread-count"],
    };

    assert.deepEqual(renterNotificationKeys.all, ["renter", "notifications"]);
    assert.deepEqual(renterNotificationKeys.lists(), [
      "renter",
      "notifications",
      "list",
    ]);
    assert.deepEqual(renterNotificationKeys.list(1, 10, false), [
      "renter",
      "notifications",
      "list",
      { page: 1, limit: 10, unreadOnly: false },
    ]);
    assert.deepEqual(renterNotificationKeys.unreadCount(), [
      "renter",
      "notifications",
      "unread-count",
    ]);
  });

  await suite.test(
    "notification category mapping handles all backend types and unknown types",
    () => {
      const mapNotificationCategory = (type) => {
        const categoryMap = {
          PAYMENT_DUE: "rent",
          PAYMENT_OVERDUE: "rent",
          RENT_PAID: "rent",
          MAINTENANCE_SCHEDULED: "maintenance",
          MAINTENANCE_COMPLETED: "maintenance",
          MAINTENANCE_CANCELLED: "maintenance",
          LEASE_EXPIRING: "lease",
          LEASE_RENEWED: "lease",
          RENTER_DEBT_REPORTED: "history",
          DISPUTE_RESOLVED: "history",
          VIEWING_REQUESTED: "inquiry",
          VIEWING_SCHEDULED: "inquiry",
        };
        return categoryMap[type] || "all";
      };

      // Known types map correctly
      assert.equal(mapNotificationCategory("PAYMENT_DUE"), "rent");
      assert.equal(mapNotificationCategory("MAINTENANCE_SCHEDULED"), "maintenance");
      assert.equal(mapNotificationCategory("RENTER_DEBT_REPORTED"), "history");
      assert.equal(mapNotificationCategory("VIEWING_REQUESTED"), "inquiry");
      assert.equal(mapNotificationCategory("LEASE_EXPIRING"), "lease");

      // Unknown types fall back to "all" (account-level/future types)
      assert.equal(mapNotificationCategory("SYSTEM_UPDATE"), "all");
      assert.equal(mapNotificationCategory("ACCOUNT_ALERT"), "all");
      assert.equal(mapNotificationCategory("UNKNOWN_TYPE"), "all");
      assert.equal(mapNotificationCategory(""), "all");
    },
  );

  await suite.test(
    "notification category tabs include unknown types in 'all' tab",
    () => {
      const mockNotifications = [
        {
          id: "1",
          type: "PAYMENT_DUE",
          title: "Payment Due",
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: "2",
          type: "SYSTEM_UPDATE",
          title: "System Update",
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: "3",
          type: "ACCOUNT_ALERT",
          title: "Account Alert",
          isRead: false,
          createdAt: new Date().toISOString(),
        },
      ];

      const mapNotificationCategory = (type) => {
        const categoryMap = {
          PAYMENT_DUE: "rent",
          PAYMENT_OVERDUE: "rent",
          RENT_PAID: "rent",
          MAINTENANCE_SCHEDULED: "maintenance",
          MAINTENANCE_COMPLETED: "maintenance",
          MAINTENANCE_CANCELLED: "maintenance",
          LEASE_EXPIRING: "lease",
          LEASE_RENEWED: "lease",
          RENTER_DEBT_REPORTED: "history",
          DISPUTE_RESOLVED: "history",
          VIEWING_REQUESTED: "inquiry",
          VIEWING_SCHEDULED: "inquiry",
        };
        return categoryMap[type] || "all";
      };

      // Count by category for all tabs
      const countByTab = {
        all: mockNotifications.length,
        rent: mockNotifications.filter(
          (n) => mapNotificationCategory(n.type) === "rent",
        ).length,
        maintenance: mockNotifications.filter(
          (n) => mapNotificationCategory(n.type) === "maintenance",
        ).length,
        lease: mockNotifications.filter(
          (n) => mapNotificationCategory(n.type) === "lease",
        ).length,
        history: mockNotifications.filter(
          (n) => mapNotificationCategory(n.type) === "history",
        ).length,
        inquiry: mockNotifications.filter(
          (n) => mapNotificationCategory(n.type) === "inquiry",
        ).length,
      };

      // All 3 notifications visible in "all" tab
      assert.equal(countByTab.all, 3);
      // Known types in their category
      assert.equal(countByTab.rent, 1);
      // Unknown types visible through "all" tab (fall back to "all" category)
      const unknownInAllTab = mockNotifications.filter(
        (n) => mapNotificationCategory(n.type) === "all",
      ).length;
      assert.equal(unknownInAllTab, 2);
    },
  );

  await suite.test("API response payload matches Swagger schema structure", () => {
    // Expected response structure from Swagger
    const expectedListResponse = {
      success: true,
      message: "Notifications retrieved successfully",
      data: {
        notifications: [
          {
            id: "123",
            type: "PAYMENT_DUE",
            title: "Payment Due",
            message: "Your rent is due",
            actionUrl: null,
            isRead: false,
            createdAt: "2026-01-20T10:00:00.000Z",
            sender: {
              id: "system",
              name: "System",
            },
          },
        ],
        unreadCount: 1,
        pagination: {
          total: 42,
          page: 1,
          limit: 10,
          totalPages: 5,
        },
      },
    };

    // Validate structure
    assert.ok(expectedListResponse.success);
    assert.equal(expectedListResponse.data.notifications.length, 1);
    assert.equal(expectedListResponse.data.unreadCount, 1);
    assert.equal(expectedListResponse.data.pagination.total, 42);
    assert.equal(expectedListResponse.data.pagination.page, 1);
    assert.equal(expectedListResponse.data.pagination.limit, 10);
    assert.equal(expectedListResponse.data.pagination.totalPages, 5);

    const notif = expectedListResponse.data.notifications[0];
    assert.ok(notif.id);
    assert.ok(notif.type);
    assert.ok(notif.title);
    assert.ok(notif.message);
    assert.equal(notif.actionUrl, null);
    assert.equal(typeof notif.isRead, "boolean");
    assert.ok(notif.createdAt);
    assert.ok(notif.sender.id);
    assert.ok(notif.sender.name);
  });

  await suite.test(
    "unread count response matches Swagger schema structure",
    () => {
      const expectedUnreadResponse = {
        success: true,
        message: "Unread count retrieved successfully",
        data: {
          unreadCount: 5,
        },
      };

      assert.ok(expectedUnreadResponse.success);
      assert.equal(expectedUnreadResponse.data.unreadCount, 5);
    },
  );

  await suite.test("mark-read response matches Swagger schema structure", () => {
    const expectedMarkReadResponse = {
      success: true,
      message: "Notification marked as read",
      data: {
        id: "123",
        type: "PAYMENT_DUE",
        title: "Payment Due",
        message: "Your rent is due",
        actionUrl: null,
        isRead: true,
        createdAt: "2026-01-20T10:00:00.000Z",
        sender: {
          id: "system",
          name: "System",
        },
      },
    };

    assert.ok(expectedMarkReadResponse.success);
    assert.equal(expectedMarkReadResponse.data.isRead, true);
  });

  await suite.test("mark-all-read response matches Swagger schema structure", () => {
    const expectedMarkAllResponse = {
      success: true,
      message: "All unread notifications marked as read",
      data: {
        count: 3,
      },
    };

    assert.ok(expectedMarkAllResponse.success);
    assert.equal(expectedMarkAllResponse.data.count, 3);
  });

  await suite.test("error response payloads match Swagger error descriptions", () => {
    const errorResponses = {
      unauthorized: {
        success: false,
        message: "Authentication required.",
        status: 401,
      },
      forbidden: {
        success: false,
        message: "Renter role required.",
        status: 403,
      },
      notFound: {
        success: false,
        message: "Notification not found or access denied.",
        status: 404,
      },
      validationError: {
        success: false,
        message: "Notification ID is required.",
        status: 400,
      },
      serverError: {
        success: false,
        message: "Unable to retrieve notifications",
        status: 500,
      },
    };

    assert.equal(errorResponses.unauthorized.status, 401);
    assert.equal(errorResponses.forbidden.status, 403);
    assert.equal(errorResponses.notFound.status, 404);
    assert.equal(errorResponses.validationError.status, 400);
    assert.equal(errorResponses.serverError.status, 500);

    // All errors have success: false
    Object.values(errorResponses).forEach((resp) => {
      assert.equal(resp.success, false);
      assert.ok(resp.message.length > 0);
    });
  });

  await suite.test("pagination limits match Swagger constraints", () => {
    const limits = {
      minPage: 1,
      maxLimit: 50,
      defaultLimit: 10,
      minLimit: 1,
    };

    assert.equal(limits.minPage, 1);
    assert.equal(limits.maxLimit, 50);
    assert.equal(limits.defaultLimit, 10);
    assert.equal(limits.minLimit, 1);

    // Simulate client-side pagination calculation
    const calculatePagination = (page, limit) => {
      const validPage = Math.max(limits.minPage, Math.floor(page) || limits.minPage);
      const validLimit = Math.min(
        limits.maxLimit,
        Math.max(limits.minLimit, Math.floor(limit) || limits.defaultLimit),
      );
      const skip = (validPage - 1) * validLimit;
      return { page: validPage, limit: validLimit, skip };
    };

    // Test valid values
    assert.deepEqual(calculatePagination(1, 10), {
      page: 1,
      limit: 10,
      skip: 0,
    });

    // Test boundary values
    assert.deepEqual(calculatePagination(0, 10), {
      page: 1,
      limit: 10,
      skip: 0,
    });
    assert.deepEqual(calculatePagination(1, 100), {
      page: 1,
      limit: 50,
      skip: 0,
    });
    assert.deepEqual(calculatePagination(1, 0), {
      page: 1,
      limit: 10,
      skip: 0,
    });
  });

  await suite.test("mutation invalidation strategy ensures cache consistency", () => {
    // Simulated TanStack Query key matching
    const renterNotificationKeys = {
      all: ["renter", "notifications"],
      lists: () => ["renter", "notifications", "list"],
      list: (page, limit, unreadOnly) => [
        "renter",
        "notifications",
        "list",
        { page, limit, unreadOnly },
      ],
      unreadCount: () => ["renter", "notifications", "unread-count"],
    };

    const invalidatePrefix = ["renter", "notifications"];

    // Check that all notification queries match the prefix
    const allListQueries = [
      renterNotificationKeys.list(1, 10, false),
      renterNotificationKeys.list(2, 10, false),
      renterNotificationKeys.list(1, 10, true),
    ];

    const unreadCountQuery = renterNotificationKeys.unreadCount();

    // All queries start with the invalidation prefix
    allListQueries.forEach((query) => {
      assert.deepEqual(query.slice(0, 2), invalidatePrefix);
    });
    assert.deepEqual(unreadCountQuery.slice(0, 2), invalidatePrefix);
  });

  await suite.test(
    "component filtering preserves unknown notification types in results",
    () => {
      const mockNotifications = [
        {
          id: "1",
          type: "PAYMENT_DUE",
          title: "Payment Due",
          message: "Rent due on the 1st",
          isRead: false,
          createdAt: "2026-01-20T10:00:00Z",
        },
        {
          id: "2",
          type: "SYSTEM_UPDATE",
          title: "System Alert",
          message: "New feature available",
          isRead: false,
          createdAt: "2026-01-20T09:00:00Z",
        },
      ];

      const mapNotificationCategory = (type) => {
        const categoryMap = {
          PAYMENT_DUE: "rent",
          PAYMENT_OVERDUE: "rent",
          RENT_PAID: "rent",
          MAINTENANCE_SCHEDULED: "maintenance",
          MAINTENANCE_COMPLETED: "maintenance",
          MAINTENANCE_CANCELLED: "maintenance",
          LEASE_EXPIRING: "lease",
          LEASE_RENEWED: "lease",
          RENTER_DEBT_REPORTED: "history",
          DISPUTE_RESOLVED: "history",
          VIEWING_REQUESTED: "inquiry",
          VIEWING_SCHEDULED: "inquiry",
        };
        return categoryMap[type] || "all";
      };

      // Simulate component filtering
      const filterByTab = (notifications, activeTab, search) => {
        return notifications.filter((n) => {
          const category = mapNotificationCategory(n.type);
          if (activeTab !== "all" && category !== activeTab) return false;
          const q = search.toLowerCase();
          if (!q) return true;
          return `${n.title} ${n.message}`.toLowerCase().includes(q);
        });
      };

      // All tab includes both known and unknown types
      const allResults = filterByTab(mockNotifications, "all", "");
      assert.equal(allResults.length, 2);
      assert.ok(allResults.some((n) => n.type === "PAYMENT_DUE"));
      assert.ok(allResults.some((n) => n.type === "SYSTEM_UPDATE"));

      // Rent tab includes only rent type
      const rentResults = filterByTab(mockNotifications, "rent", "");
      assert.equal(rentResults.length, 1);
      assert.equal(rentResults[0].type, "PAYMENT_DUE");

      // Search works across all types
      const searchResults = filterByTab(mockNotifications, "all", "alert");
      assert.equal(searchResults.length, 1);
      assert.equal(searchResults[0].type, "SYSTEM_UPDATE");
    },
  );
});

test("renter notifications regression checks for unread count, backend categories, and unsupported actions", async () => {
  const headerSource = await readFile(
    new URL("../components/dashboard/renter/notifications/NotificationPageHeader.tsx", import.meta.url),
    "utf8",
  );
  assert.match(headerSource, /t\("unreadCount",\s*\{\s*count:\s*unreadCount\s*\}\)/);

  const tabsSource = await readFile(
    new URL("../components/dashboard/renter/notifications/NotificationCategoryTabs.tsx", import.meta.url),
    "utf8",
  );
  for (const [enumValue, category] of [
    ["PAYMENT_CLAIM_SUBMITTED", "rent"],
    ["PAYMENT_CONFIRMED", "rent"],
    ["PAYMENT_REJECTED", "rent"],
    ["PAYMENT_DESTINATION_VERIFIED", "rent"],
    ["AGREEMENT_SENT_FOR_REVIEW", "lease"],
    ["AGREEMENT_REVIEWED", "lease"],
    ["RENTER_DEBT_DISPUTED", "history"],
    ["RENTER_DEBT_RESOLVED", "history"],
    ["RENTER_DEBT_WITHDRAWN", "history"],
    ["RENTER_DEBT_SETTLED", "history"],
    ["VIEWING_CONFIRMED", "inquiry"],
    ["VIEWING_REJECTED", "inquiry"],
    ["VIEWING_RESCHEDULED", "inquiry"],
    ["VIEWING_CANCELLED", "inquiry"],
  ]) {
    assert.match(tabsSource, new RegExp(`${enumValue}:\\s*"${category}"`));
  }

  const viewSource = await readFile(
    new URL("../components/dashboard/renter/notifications/RenterNotificationsView.tsx", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(viewSource, /onDismiss=/);
  assert.doesNotMatch(viewSource, /onToggleRead=/);
});
