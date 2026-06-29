// ======================================
// FlowPilot AI
// app.js
// ======================================

const WEBHOOK_URL = "https://navithae.app.n8n.cloud/webhook/flowpilot";

const form = document.getElementById("projectForm");
const loading = document.getElementById("loading");
const dashboard = document.getElementById("dashboard");
const stepText = document.getElementById("stepText");

const steps = [
    "Receiving Project Request...",
    "Analyzing Requirements...",
    "Extracting Business Intelligence...",
    "Determining Priority...",
    "Assigning Departments...",
    "Generating AI Report..."
];

form.addEventListener("submit", async function (e) {

    e.preventDefault();

    dashboard.classList.add("hidden");
    loading.classList.remove("hidden");

    let step = 0;

    stepText.innerText = steps[0];

    const interval = setInterval(() => {

        step++;

        if(step < steps.length){

            stepText.innerText = steps[step];

        }

    },1000);

    try{

        const response = await fetch(WEBHOOK_URL,{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                name:document.getElementById("name").value,

                email:document.getElementById("email").value,

                request:document.getElementById("request").value

            })

        });

        if(!response.ok){

            throw new Error("Server Error : " + response.status);

        }

        const responseData = await response.json();

        const data = Array.isArray(responseData)
            ? responseData[0]
            : responseData;

        console.log("FlowPilot Response :",data);

        clearInterval(interval);

        loading.classList.add("hidden");

        dashboard.classList.remove("hidden");

        populateDashboard(data);

        dashboard.scrollIntoView({

            behavior:"smooth"

        });

    }

    catch(err){

        clearInterval(interval);

        loading.classList.add("hidden");

        alert(err.message);

        console.error(err);

    }

});

function populateDashboard(data){

    // ----------------------------
    // Project
    // ----------------------------

    document.getElementById("projectType").innerText =
        data.project?.type || "Not Available";

    document.getElementById("priority").innerText =
        data.analysis?.priority || "Medium";

    document.getElementById("budget").innerText =
        data.project?.budget
        ? "₹ " + Number(data.project.budget).toLocaleString()
        : "Not Available";

    document.getElementById("timeline").innerText =
        data.project?.timeline || "Not Available";

    document.getElementById("summary").innerText =
        data.generated_content?.internal_project_summary ||
        "No summary generated.";


    // ----------------------------
    // Departments
    // ----------------------------

    const dept=document.getElementById("departments");

    dept.innerHTML="";

    if(data.routing?.departments &&
        data.routing.departments.length){

        data.routing.departments.forEach(d=>{

            const li=document.createElement("li");

            li.innerHTML="🏢 "+d;

            dept.appendChild(li);

        });

    }else{

        dept.innerHTML="<li>No department assigned</li>";

    }


    // ----------------------------
    // Technology Stack
    // ----------------------------

    const tech=document.getElementById("techStack");

    tech.innerHTML="";

    if(Array.isArray(data.recommendations?.technology_stack)){

        if(data.recommendations.technology_stack.length){

            data.recommendations.technology_stack.forEach(t=>{

                const li=document.createElement("li");

                li.innerHTML="💻 "+t;

                tech.appendChild(li);

            });

        }else{

            tech.innerHTML="<li>No recommendation</li>";

        }

    }else if(data.recommendations?.technology_stack){

        tech.innerHTML=
        "<li>💻 "+data.recommendations.technology_stack+"</li>";

    }else{

        tech.innerHTML="<li>No recommendation</li>";

    }


    // ----------------------------
    // Missing Information
    // ----------------------------

    const missing=document.getElementById("missingInfo");

    missing.innerHTML="";

    if(data.requirements?.missing_information &&
        data.requirements.missing_information.length){

        data.requirements.missing_information.forEach(item=>{

            const li=document.createElement("li");

            li.innerHTML="⚠️ "+item;

            missing.appendChild(li);

        });

    }else{

        missing.innerHTML="<li>No missing information</li>";

    }

}