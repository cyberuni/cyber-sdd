# Evidence: Use-Case Realization

All pages accessed 2026-12-03. The RUP pages are archived university mirrors of the Rational
Unified Process web site (copyright 2001 era); IBM's own current host was not found.

## Cluster 1: the RUP construct

### E01

- **Claim:** The RUP use-case realization "separates the concerns of system specifiers,
  represented by the use-case model and requirements, from those of system designers." It groups
  design-model artifacts tied to one use case, mainly collaboration and sequence diagrams that
  show the use case's behavior through collaborating objects.
- **Status:** confirmed
- **Confidence:** high
- **Source label:** RUP artifact page, "Use-Case Realization"
- **Source URL:** https://cin.ufpe.br/~if682/RUP/process/artifact/ar_ucrea.htm
- **Source type:** primary (RUP documentation, archived mirror)

### E02

- **Claim:** The artifact's properties are: Flow of Events Design (optional text, "rarely
  needed"), Interaction Diagrams (sequence and collaboration), Class Diagrams (participating
  classes and relationships), Derived Requirements (requirements such as non-functional ones "not
  handled in the design model but needed during implementation"), and a Realization Association
  (a dependency tracing it to the use case).
- **Status:** confirmed
- **Confidence:** high
- **Source URL:** https://cin.ufpe.br/~if682/RUP/process/artifact/ar_ucrea.htm
- **Source type:** primary

### E03

- **Claim:** UML representation in RUP is a collaboration stereotyped "use-case realization"; the
  RUP Small Projects copy words it as a Collaboration or CollaborationInstanceSet stereotyped
  «use-case realization» that expresses "the behavior of model elements performing some or all of a
  Use Case." Tracing is by a stereotyped dependency to the use case.
- **Status:** confirmed
- **Confidence:** high
- **Source label:** RUP artifact page; RUP Small Projects work product page
- **Source URL:** https://cin.ufpe.br/~if682/RUP/process/artifact/ar_ucrea.htm and
  https://home.iscte-iul.pt/~hro/RUPSmallProjects/core.base_rup/capabilitypatterns/rup_use_case_realization_149F52A9.html
- **Source type:** primary

### E04

- **Claim:** Role and timing. The Designer role performs it; the use-case designer is responsible
  for the integrity of the realization (fulfills its requirements and "only the behavior of its
  use case," readable diagrams, correct trace, correct handling of include/extend), and is not
  responsible for the classes and relationships used, which belong to other designers. Timing:
  created in Elaboration for architecturally significant use cases, the rest in Construction.
  Tailoring: one realization per use case that must be expressed in the design model; omitted if
  use cases are not used.
- **Status:** confirmed
- **Confidence:** high
- **Source URL:** https://cin.ufpe.br/~if682/RUP/process/artifact/ar_ucrea.htm
- **Source type:** primary
- **Notes:** The Small Projects copy (E03 URL) says it names no responsible role and lists the
  artifact as optional; the two mirrors differ on this point.

### E05

- **Claim:** Why separate it from the use case: it lets use cases "be managed separately from
  their realizations"; this matters most on large projects and product families where one use case
  may be designed differently per product, and a design change can be made "without altering the
  baselined use case." Each use case has a realization in the design model linked by a
  realization relationship, drawn as a dashed arrow with a hollow generalization-style arrowhead
  (or a dependency stereotyped realize).
- **Status:** confirmed
- **Confidence:** high
- **Source label:** RUP guideline, "Use-Case Realization"
- **Source URL:** https://cin.ufpe.br/~if682/RUP/process/modguide/md_ucrea.htm and
  https://home.iscte-iul.pt/~hro/RUPSmallProjects/core.base_rup/guidances/guidelines/use-case_realization_C690D81F.html
- **Source type:** primary

### E06

- **Claim:** Many-to-many. The guideline states that "a class often takes part in several
  realizations," so the requirements each realization places on it "must be coordinated during
  design." The realization holds class diagrams of its participating classes and subsystems.
- **Status:** confirmed
- **Confidence:** high
- **Source URL:** https://cin.ufpe.br/~if682/RUP/process/modguide/md_ucrea.htm
- **Source type:** primary
- **Notes:** The fetch tool's summary said the page "does not discuss many-to-many class
  relationships specifically"; the one-class-in-several-realizations sentence is the only
  statement of it found. The reverse direction (many classes per use case) is the definition itself.

### E07

- **Claim:** Use-Case Analysis (Designer, once per iteration) finds analysis classes for each
  realization in three kinds (boundary, entity, control), distributes behavior to them through
  collaboration diagrams per scenario, and derives each class's responsibilities from the messages.
  Use-Case Design then refines realizations with one sequence diagram per flow variant (basic flow
  first, then errors, time-outs, bad input); it takes the Use-Case Realization as input and output.
- **Status:** confirmed
- **Confidence:** high
- **Source URL:** https://cin.ufpe.br/~if682/RUP/process/activity/ac_ucana.htm and
  https://cin.ufpe.br/~if682/RUP/process/activity/ac_ucdes.htm
- **Source type:** primary

### E08

- **Claim:** The 1999 overview by Jacobson, Booch, and Rumbaugh: the design model defines "(a) the
  static structure of the system as subsystems, classes, and interfaces and (b) the use cases
  realized as collaborations among the subsystems, classes, and interfaces." The models are
  related by trace dependencies "backwards and forwards": "a use case (in the use-case model) can
  be traced to a use-case realization (in the design model) to a test case (in the test model)."
  Developers review each model "for conformance to the use-case model."
- **Status:** confirmed
- **Confidence:** high
- **Source label:** Jacobson, Booch, Rumbaugh, "The Unified Process," IEEE Software, May/June 1999,
  pp. 96-102 (introductory chapter of *The Unified Software Development Process*)
- **Source URL:** https://people.eecs.ku.edu/~saiedian/810/Readings/rup-unified-process.pdf
- **Source type:** primary (authors' own article; text read from the PDF)

## Cluster 2: UML

### E09

- **Claim:** UML 2.5.1 defines Collaboration as "a structure of collaborating elements (roles),
  each performing a specialized function, which collectively accomplish some desired
  functionality" (clause 11.8.4). It defines Realization as a specialized Abstraction dependency
  between a specification (supplier) and its implementation (client); "implementation" is "not
  strictly defined" but implies a more refined or elaborate form (clause 7.7.3.4). A UseCase "may
  also be described indirectly through a Collaboration that uses the UseCase and its Actors as the
  Classifiers that type its parts" (clause 18.1.3.1).
- **Status:** confirmed
- **Confidence:** high
- **Source label:** OMG, *Unified Modeling Language* 2.5.1, formal/17-12-05
- **Source URL:** https://www.omg.org/spec/UML/2.5.1/PDF
- **Source type:** primary (PDF converted to text and searched)

### E10

- **Claim:** The phrase "use-case realization" and the stereotype «use-case realization» do not
  occur in the UML 2.5.1 text (searched; zero matches). The stereotype is RUP's, layered on UML's
  Collaboration and Realization.
- **Status:** confirmed (absence in the searched text)
- **Confidence:** high
- **Source URL:** https://www.omg.org/spec/UML/2.5.1/PDF
- **Source type:** primary

## Cluster 3: criticism and later practice

### E11

- **Claim:** Simons and Graham report that designers "were then refusing to implement the models
  produced by the analysts, since it was often impossible to map from use case models and sequence
  diagrams onto anything that a conventional software engineer would recognise." They report
  developers turning nouns in a use-case description into objects in sequence diagrams "in a naive
  one-to-one way," and that sequence diagrams were drawn too early, before the object concepts were
  settled. They also report use-case granularity conflicting with the branching that sequence
  diagrams express poorly (in UML 1.x).
- **Status:** confirmed
- **Confidence:** medium
- **Source label:** Simons and Graham, "37 Things that Don't Work in Object-Oriented Modelling
  with UML" (late 1990s; the fetched copy carries no date; it cites UML 1.1)
- **Source URL:** https://staffwww.dcs.shef.ac.uk/people/A.Simons/research/papers/uml37things.pdf
- **Source type:** primary (experience report), dated; criticizes UML 1.x sequence-diagram practice,
  not the realization construct by name

### E12

- **Claim:** OpenUP, the lightweight Eclipse-hosted descendant of RUP, keeps a "Use-Case
  Realizations" guideline: a realization "represents how a use case will be implemented in terms of
  collaborating objects," kept apart from the use case so requirements and design change
  independently; a first pass can be at the analysis level and refined later, and a team with
  well-understood architecture can start at design level. It frames the benefit as checking the
  design can perform the behavior and keeping it simple, cohesive, and easier "to test, trace, and
  manage."
- **Status:** confirmed
- **Confidence:** medium
- **Source URL:** https://www.utm.mx/~caff/doc/OpenUPWeb/openup/guidances/guidelines/uc_realizations_448DDA77.html
- **Source type:** primary (archived OpenUP build; version and date not shown)
- **Notes:** A June 2006 EPF meeting record also proposes making the use-case model optional in
  OpenUP (https://www.eclipse.org/lists/epf-dev/doc_IP_IvMQsH.doc, seen only in search results,
  not read).

### E13

- **Claim:** Use-Case 2.0 (Jacobson, Spence, Bittner, 2011) makes the use-case slice, "a carefully
  selected part of a use case," the unit of work, cutting through requirements, design,
  implementation, and test; each slice carries references to its use case and flows and to the
  tests that verify it. The text found does not use "realization" as a work product.
- **Status:** partially confirmed
- **Confidence:** medium
- **Source label:** Search synthesis over Use-Case 2.0 summaries; the ACM Queue article was
  blocked (HTTP 403)
- **Source URL:** https://queue.acm.org/detail.cfm?id=2912151 (not read);
  https://www.microtool.de/en/knowledge-base/how-use-case-2-0-works/ (secondary)
- **Source type:** secondary
- **Notes:** The same dossier family cites this under E01 and E02 of
  `.research/use-case-elicitation/evidence.md`.

### E14

- **Claim:** A Sparx Systems practitioner whitepaper says analysis objects stay "logical" while
  Design Model elements are directly recognizable in source code, and that the author stopped
  building analysis models and keeps interaction diagrams "at the component level."
- **Status:** unverified (search-result snippet only; the PDF was not fetched)
- **Confidence:** low
- **Source URL:** https://sparxsystems.com/downloads/whitepapers/Pitfalls using UML in RUP _part 2_.pdf
- **Source type:** secondary

## Cluster 4: SDD v2 side

### E15

- **Claim:** The settled SDD v2 design (2026-12-03) is as stated in the task brief for this dossier:
  feature project spec, architecture-organized pieces with their own implementation specs, and a
  per-feature `realization.md` of collaboration graphs per design criterion, written by the
  implementation's Architect, held by `implement`; completeness is the chain criterion,
  collaboration (judged once), every edge cited or tested, each piece's chain, test verdicts.
- **Status:** confirmed (stated by the owner; no repo file exists yet)
- **Confidence:** high
- **Source type:** primary (the design brief)
