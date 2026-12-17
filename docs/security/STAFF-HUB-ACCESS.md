# Staff Hub

The public menu uses /staff-hub with prefetch disabled. The route handler sets private, no-store responses and a fixed redirect based on the existing Auth.js session.

| Visitor | Destination |
| --- | --- |
| Signed out | /admin/login with the fixed /admin/recruitment callback |
| Active staff member with recruitment:read in the configured organization | /admin/recruitment |
| Other authenticated account, including a candidate | /admin/unauthorized |

The gateway ignores caller-supplied destinations. Management actions continue to require recruitment:manage. The existing workspace, APIs, candidate ownership rules and protected resume handler remain responsible for authorization. CMS administration retains its own permissions. Candidate registration and login remain separate. Search engine directives have no authorization role.

There is no new ERP, procurement workflow or payment processor. Test the gateway with representative organization roles before enabling a new staff group. No credentials or test session values belong in test reports.
