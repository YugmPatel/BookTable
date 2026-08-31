# BookTable - Team TechTitans Project Journal

This journal documents our team's weekly progress, key decisions, XP core values and links to our design and planning artifacts.

---

## Weekly Scrum Log

Each entry answers:
- What tasks did I complete?
- What am I working on next?
- What is blocked?

### 🗓️ Week 1: Feb 12 – Feb 18
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 1 | Bharathi | Set up repo, cloned starter template | Initial UI wireframes | None |
| Week 1 | Shubham | Set up repo, cloned starter template | Decide on Server side and API Tech stack | None |
| Week 1 | Saurabh | Set up repo, cloned starter template | Decide on Server side and API Tech stack | None |
| Week 1 | Yugm | Set up repo, cloned starter template | UI Prep | None |

### 🗓️ Week 2: Feb 19 – Feb 25
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 2 | Bharathi | Designed Login/SignUp pages with role selection | Add routing for role-based redirection | Waiting on final role schema from backend |
| Week 2 | Shubham | Chose FastAPI and set up basic route stubs | Build login/register API | Confirm DB schema with Saurabh |
| Week 2 | Saurabh | Created initial ER diagram & DB schema | Implement database migrations | Need feedback from API team |
| Week 2 | Yugm | Designed Customer landing page wireframes | Start customer search UI | Coordination with backend for search API |

### 🗓️ Week 3: Feb 26 – Mar 3
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 3 | Bharathi | Integrated login routing with localStorage + mock JWT | Build admin dashboard UI | Actual role still missing from backend token |
| Week 3 | Shubham | Built auth routes (login/register/verify JWT) | Secure APIs with JWT | Need CORS config from Saurabh |
| Week 3 | Saurabh | Deployed DB to local Postgres & wrote initial seed script | Set up on cloud instance | Access credentials pending |
| Week 3 | Yugm | Created Customer UI for search/filter | Connect with backend API | Search endpoint not yet returning data |

### 🗓️ Week 4: Mar 4 – Mar 10
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 4 | Bharathi | Created Admin nav + styled dashboard UI | Add pending approvals layout | Waiting for sample data |
| Week 4 | Shubham | Added endpoints for customer search & bookings | Add admin approval endpoints | Awaiting schema review |
| Week 4 | Saurabh | Provisioned AWS EC2 instance for backend | Set up auto-scaling group | Permission to link GitHub CI pending |
| Week 4 | Yugm | Developed booking confirmation screen | Wire it to API call | Booking API incomplete |

### 🗓️ Week 5: Mar 11 – Mar 17
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 5 | Bharathi | Added profile dropdown & admin nav final polish | Integrate mock approval cards | API to approve/reject pending |
| Week 5 | Shubham | Completed approval/reject backend logic | Add unit tests | Blocked on DB rollback script |
| Week 5 | Saurabh | Connected backend to live Postgres on AWS | Set up DB backups and monitoring | Script errors with cron setup |
| Week 5 | Yugm | Integrated booking API with UI | Improve customer UI responsiveness | Limited test data available |

### 🗓️ Week 6: Mar 18 – Mar 24
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 6 | Bharathi | Integrated API-based approval for admin UI | Add final CSS and toast alerts | Approval API slow in dev |
| Week 6 | Shubham | Refactored API responses, added status codes | Add pagination for admin APIs | Frontend team requested count info |
| Week 6 | Saurabh | Added load balancer, tested EC2 scaling | Enable HTTPS via certbot | Port conflicts in nginx config |
| Week 6 | Yugm | Completed customer dashboard + maps integration | Polish manager UI for listing upload | Need sample image upload format |

### 🗓️ Week 7: Mar 25 – Apr 7
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 7 | Bharathi | Created UI wireframes and component diagram | End - End Admin Functionality | None |
| Week 7 | Shubham | Created deployment diagram | Review and refine based on feedback | None |
| Week 7 | Saurabh | Helped with team diagrams + backups | Tag project artifacts in README | None |
| Week 7 | Yugm | Linked all UI pages to role-based dashboards | Test & validate flows | Some state cleanup required |

### 🗓️ Week 8: Apr 8 – Apr 21
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 8 | Bharathi | Finalized admin functionality,  UX test across roles  | Prepare README , UI consistency checks | None |
| Week 8 | Shubham | Wrote tests and validated all backend APIs | Create Swagger doc summary | Waiting on a few test tokens |
| Week 8 | Saurabh | Completed final deployment and DNS config | Help with team final video demo | Needs logo and intro content |
| Week 8 | Yugm | Final customer and manager UI cleanup | Add scroll + mobile tweaks | None |

### 🗓️ Week 9: Apr 22 – May 5
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 9 | Bharathi | Final UI testing, Bug Fixing | Final GitHub cleanup | None |
| Week 9 | Shubham | API testing, error edge cases | Archive Postman tests | None |
| Week 9 | Saurabh | Monitored server traffic, setup alerts | Assist with performance tuning | None |
| Week 9 | Yugm |Bug Fixing| Demo Prep | None |

### 🗓️ Week 10: May 6 – May 12
| Week | Name | Completed | Next | Blocked |
|------|------|-----------|------|---------|
| Week 10 | Bharathi | Final UI Modifications,final README, journal submission | Make UI Presentation Ready | None |
| Week 10 | Shubham | Assisted demo coordination + testing | Project Presentation | None |
| Week 10 | Saurabh | Deployment final check, backups | Project Presentation | None |
| Week 10 | Yugm | Final UI  Modifications | Make UI Presentation Ready | None |

---

# XP Core Values in Practice

Throughout the BookTable project, our team closely aligned with two critical Extreme Programming (XP) values: **Communication** and **Feedback**. These values not only streamlined our collaboration but also helped us build a scalable, user-centric solution.

---

### 1. Communication

We prioritized consistent and transparent communication across all team members and roles. This was critical given our distributed development responsibilities across frontend, backend, and deployment.

**a. Standups and Real-Time Syncs**
- Conducted weekly team standups via Whatsapp and Google Meet to discuss accomplishments, blockers, and task planning.
- Maintained ad-hoc syncs when deep discussions were needed on integrations, schema design, or UI logic.

**b. GitHub Collaboration & Issue Tracking**
- Leveraged GitHub Projects and Issues for tracking deliverables across sprints.
- Pull requests were always peer-reviewed and included context-driven descriptions and screenshots to facilitate review.
- Clearly assigned tasks using labels, assignees, and milestones.

**c. Shared Design and API Docs**
- Used Google Docs and Draw.io collaboratively for database schemas, UI wireframes, and API specifications.
- Decisions were documented in a central shared folder and reviewed by the team before implementation.

**d. Fast Feedback on Roadblocks**
- Issues such as deployment bugs, missing tokens, or role mismatch were quickly flagged and resolved via open chats or GitHub discussions.

---

### 2. Feedback

Rapid and continuous feedback helped shape the evolution of the BookTable platform. It ensured early validation and course correction at every step.

**a. Sprint-End Internal Reviews**
- Conducted internal demos at the end of each sprint where each role-based feature was walked through by the owner.
- Feedback loops helped polish navigation flows and fix inconsistencies.

**b. Peer Code Reviews & Linting**
- Code reviews were mandatory for all PRs, enforcing consistent code quality and knowledge sharing.
- ESLint and Prettier were integrated early to maintain coding standards.

**c. Functional Feedback from Team QA**
- While formal QA wasn’t a separate role, team members actively tested each other’s work.
- Customer dashboard testing revealed UX bugs like double alerts and role-based nav glitches, which were fixed collaboratively.

**d. GitHub Feedback Labels**
- GitHub Issues were labeled with `feedback`, `UX`, or `improvement` for items arising from peer or demo feedback.
- These items were then prioritized in future sprints or hotfixes.

---

### Summary

These XP values served as the foundation of our Agile delivery. Embracing **Communication** helped us move fast without confusion. Focusing on **Feedback** ensured we improved the product iteratively and collaboratively. Together, they created a culture of trust, accountability, and shared ownership.


*Maintained by: Bharathi Vetukuri and team Techtitans*

