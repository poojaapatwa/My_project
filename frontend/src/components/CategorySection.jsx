import React from "react";

function CategorySection() {
  const categories = [
    { icon: "bi-building", title: "Banquet Hall" },
    { icon: "bi-tree", title: "Lawn" },
    { icon: "bi-house-heart", title: "Resort" },
    { icon: "bi-bank", title: "Conference Hall" },
    { icon: "bi-heart-fill", title: "Wedding Venue" },
    { icon: "bi-balloon", title: "Party Hall" },
  ];

  return (
    <section className="container my-5">
      <div className="text-center mb-5">
        <h2 className="fw-bold">Browse by Category</h2>
        <p className="text-muted">Choose the perfect venue for your event.</p>
      </div>

      <div className="row g-4">
        {categories.map((category, index) => (
          <div className="col-md-4 col-lg-2" key={index}>
            <div className="card text-center shadow-sm border-0 h-100">
              <div className="card-body">
                <i className={`${category.icon} fs-1 text-primary`}></i>
                <h6 className="mt-3">{category.title}</h6>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default CategorySection;