import multer from "multer"
import Employee from "../models/Employee.js"
import User from "../models/User.js"
import bcrypt from 'bcrypt'
import path from 'path';
import Department from '../models/Department.js'
import DepartmentHead from '../models/DepartmentHeads.js'



const storage = multer.diskStorage({
    destination: (res, file, cb) => {
        cb(null , "public/uploads")
    },
    filename: (res, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname) )
    }
})

const upload = multer({storage : storage})

const addEmployee = async (req, res) => {
    try { 
        const {
            name, 
            email,
            employeeId,
            dob,
            gender,
            maritalStatus,
            designation,
            department,
            salary,
            password,
            role,
        } = req.body

        const user = await User.findOne({ email })
        if (user) {
            return res.status(400).json({success : false , error : "User already registered"})
        }

        const hashPassword = await bcrypt.hash(password, 10)

        const newUser = new User({
            name,
            email,
            password: hashPassword,
            role,
            profileImage: req.file ? req.file.filename : "",
            isDepartmentHead: role === "departmentHead" ? true : false,
        })
        const existingEmployee = await Employee.findOne({ employeeId});
        if (existingEmployee) {
        return res.status(400).json({ success: false, error: "Employee ID already exists." });
        }
        const savedUser = await newUser.save()

        const newEmployee = new Employee({
            userId: savedUser._id,
            employeeId,
            dob,
            gender,
            maritalStatus,
            designation,
            department,
            salary,
            isDepartmentHead: role === "departmentHead" ? true : false,
        })



        const savedEmployee = await newEmployee.save()

        if (role === "departmentHead") {
            const departmentHead = new DepartmentHead({
                employee: savedEmployee._id,     
                department: department, 
                isDepartmentHead :true,
            })
            await departmentHead.save()
        }

        return res.status(200).json({success : true , message: "Employee created successfully"})
    } catch (error) {
        console.error(error)
        return res.status(500).json({success : false , message: "Server error in adding employee"})
    }
}

const getEmployees = async (req, res) => {
    try {
        

        const employees = await Employee.find().populate('userId', { password: 0 }).populate("department")
            return res.status(200).json({ success: true, employees })
    } catch (error) {
        return res.status(500).json({success :false , error :"get employees server error"})
    }
}
const getEmployee = async (req, res) => {
    const {id} =req.params
    try {
        let employee;
        employee = await Employee.findById({_id: id}).populate('userId',{password: 0}).populate("department")
        if (!employee) {
            employee =  await Employee.findOne({userId: id}).populate('userId',{password: 0}).populate("department")
        }
        return res.status(200).json({ success: true, employee })
    } catch (error) {
        return res.status(500).json({success :false , error :"get employees server error"})
    }
}

const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            maritalStatus,
            designation,
            department,
            salary,
        } = req.body;

        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({ success: false, error: "Employee not found" });
        }

        const user = await User.findById(employee.userId);
        if (!user) {
            return res.status(404).json({ success: false, error: "User not found" });
        }

        const updateUser= await User.findByIdAndUpdate(employee.userId, { name });

        const updateEmployee= await Employee.findByIdAndUpdate(id, {
            maritalStatus,
            designation,
            department,
            salary
        });

        const departmentHead = await DepartmentHead.findOne({ employee: employee._id });

        if (departmentHead) {
            const updateDepHead= await DepartmentHead.findByIdAndUpdate(departmentHead._id, {
                department,
                updatedAt: Date.now()
            });
        }

        if (!updateEmployee || !updateUser){
        return res.status(500).json({ success: false, message: "Doucment not found " });
        }
        return res.status(200).json({ success: true, message: "Employee updated successfully" });

    } catch (error) {
        console.error("Update Error:", error);
        return res.status(500).json({ success: false, error: "Server error during employee update" });
    }
};



const fetchEmployeesByDepId = async(req, res) => {
    const {id} =req.params
    try {
        const employees = await Employee.find({department : id}).populate("userId", "name") 
        return res.status(200).json({success:true , employees})
    } catch (error) {
        return res.status(500).json({success :false , error :"get employeesbyDepId server error"})
    }
}

export {addEmployee, upload ,getEmployees ,getEmployee,updateEmployee ,fetchEmployeesByDepId}